"""Add a tune to the Combo 2 Practice Companion.

Usage:  python tools/add_tune.py "C:/path/to/Tune Folder" [--title "..."]
        (or drag the folder onto tools/Add Tune.bat)

The source folder layout is described in tools/ADDING-A-TUNE.md. In short:
  melody/   concert lead sheet (Melody.musicxml) + optional artist statements
  solos/    reference solo transcriptions, concert pitch
  samples/  optional per-instrument sample solos, already in their own key
  study/    chords / guidetones / chordscales / keycentres, concert pitch
  piano/    graded comping exports, used as engraved
  bass/     graded bass line exports, used as engraved
  audio/    backing*.mp3, playalong.*, everything else = listening

melody, solos and study are transposed to concert/Bb/Eb/bass clef, run
through the engraving rules (tools/engrave.py) and laid out 4 bars per
system (5 with an anacrusis). piano, bass and samples are wrapped exactly
as engraved. A tune block with EDIT ME placeholders is appended to
js/data.js and the cache versions are bumped.
"""
import argparse, copy, json, os, re, shutil, sys, unicodedata

TOOLS = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(TOOLS)
sys.path.insert(0, TOOLS)

from engrave import normalise  # noqa: E402
from music21 import converter, clef, stream, interval, layout  # noqa: E402
from music21.musicxml.m21ToXml import GeneralObjectExporter  # noqa: E402

TRANSPOSITIONS = [
    ("concert", None),
    ("bb", "M2"),
    ("eb", "M6"),
    ("bass", "P-8"),
]
STUDY_TYPES = ["chords", "guidetones", "chordscales", "keycentres"]
KNOWN_INSTRUMENTS = ["Trumpet", "Alto Sax", "Clarinet", "Trombone", "Piano", "Bass"]
AUDIO_EXTS = {".mp3", ".m4a", ".ogg", ".wav"}
XML_EXTS = {".musicxml", ".xml"}


def slugify(text):
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    text = re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()
    return text or "tune"


def to_xml(score):
    return GeneralObjectExporter(score).parse().decode("utf-8")


def set_bass_clef(score):
    for part in score.parts:
        measures = part.getElementsByClass(stream.Measure)
        if not measures:
            continue
        for c in list(measures[0].getElementsByClass(clef.Clef)):
            measures[0].remove(c)
        measures[0].insert(0, clef.BassClef())


def detect_anacrusis(score):
    """True if the first bar is a pickup: shorter than a full bar, a full bar
    starting with a hidden rest (the MuseScore hidden-rest encoding), or a
    full bar of leading rests (at least a beat) followed only by notes."""
    part = score.parts[0]
    m1 = part.getElementsByClass(stream.Measure).first()
    if m1 is None:
        return False
    first = m1.notesAndRests.first()
    if first is not None and first.isRest and getattr(first.style, "hideObjectOnPrint", False):
        return True
    try:
        if float(m1.duration.quarterLength) < float(m1.barDuration.quarterLength) - 0.25:
            return True
    except Exception:
        pass
    lead, saw_note, rest_after_note = 0.0, False, False
    for e in m1.notesAndRests:
        if e.isRest:
            if saw_note:
                rest_after_note = True
            else:
                lead += float(e.quarterLength)
        else:
            saw_note = True
    return saw_note and not rest_after_note and lead >= 1.0


def relayout(score, anac):
    """Strip existing breaks, insert 4-bar system breaks (first system holds
    the pickup plus 4 when there is an anacrusis)."""
    for part in score.parts:
        measures = list(part.getElementsByClass(stream.Measure))
        for m in measures:
            for o in list(m.getElementsByClass((layout.SystemLayout, layout.PageLayout))):
                m.remove(o)
        for idx, m in enumerate(measures):
            if idx == 0:
                continue
            brk = (idx >= 5 and (idx - 5) % 4 == 0) if anac else (idx >= 4 and idx % 4 == 0)
            if brk:
                m.insert(0, layout.SystemLayout(isNew=True))


def wrap(slug, score_id, xml):
    out_dir = os.path.join(ROOT, "js", "scores", slug)
    os.makedirs(out_dir, exist_ok=True)
    path = os.path.join(out_dir, score_id + ".js")
    with open(path, "w", encoding="utf-8") as f:
        f.write(
            'window.SCORES = window.SCORES || {};\n'
            'window.SCORES[%s] = window.SCORES[%s] || {};\n'
            'window.SCORES[%s][%s] = %s;\n'
            % (json.dumps(slug), json.dumps(slug), json.dumps(slug),
               json.dumps(score_id), json.dumps(xml))
        )
    return path


def gen_transposed(src_path, id_prefix, slug):
    """Concert source -> concert/bb/eb/bass files, engraving rules applied."""
    base = converter.parse(src_path)
    anac = detect_anacrusis(base)
    for tkey, iv in TRANSPOSITIONS:
        s = copy.deepcopy(base)
        if iv is not None:
            s = s.transpose(interval.Interval(iv))
        if tkey == "bass":
            set_bass_clef(s)
        normalise(s)
        relayout(s, anac)
        wrap(slug, "%s-%s" % (id_prefix, tkey), to_xml(s))
    return anac


def clean_as_engraved(xml):
    """Keep the file exactly as engraved, minus page chrome. Page breaks
    become system breaks because the app ignores page breaks."""
    xml = re.sub(r"<credit[ >].*?</credit>", "", xml, flags=re.S)
    xml = re.sub(r"<movement-title>.*?</movement-title>", "", xml, flags=re.S)
    xml = re.sub(r"<work>.*?</work>", "", xml, flags=re.S)
    xml = re.sub(r'\s*page-number="[^"]*"', "", xml)
    return xml.replace('new-page="yes"', 'new-system="yes"')


def wrap_as_engraved(src_path, slug, score_id):
    with open(src_path, encoding="utf-8") as f:
        wrap(slug, score_id, clean_as_engraved(f.read()))


def numeric_key(name):
    m = re.search(r"(\d+)", name)
    return (0, int(m.group(1)), name.lower()) if m else (1, 0, name.lower())


def label_from_filename(stem, title):
    """'Level 3 - Blue Bossa- Two Feel - Melody' -> 'Two Feel'."""
    s = re.sub(r"^\s*\d+\s*[-_.]\s*", "", stem)
    s = re.sub(r"^level\s*\d+\s*[-_ ]*", "", s, flags=re.I)
    s = re.sub(r"[-_ ]*melody\s*$", "", s, flags=re.I)  # generator apps append the source name
    if "- " in s:
        s = s.split("- ")[-1]
    s = re.sub(re.escape(title), "", s, flags=re.I).strip(" -_")
    return s or stem


def find_dir(src, *names):
    """Find a subfolder by any of several human names, ignoring case,
    spaces and punctuation ('Piano Comping' matches 'pianocomping')."""
    wanted = {re.sub(r"[^a-z]", "", n.lower()) for n in names}
    for d in sorted(os.listdir(src)):
        p = os.path.join(src, d)
        if os.path.isdir(p) and re.sub(r"[^a-z]", "", d.lower()) in wanted:
            return p
    return ""


def remove_tune_block(text, slug):
    """Delete a tune's block from data.js (kit-shaped blocks: opening line
    exactly '  {' and closing line exactly '  }' or '  },')."""
    lines = text.split("\n")
    idline = next((i for i, l in enumerate(lines)
                   if re.search(r'id:\s*"%s"' % re.escape(slug), l)), None)
    if idline is None:
        return text
    start = idline
    while start >= 0 and lines[start] != "  {":
        start -= 1
    end = idline
    while end < len(lines) and lines[end] not in ("  }", "  },"):
        end += 1
    if start < 0 or end >= len(lines):
        sys.exit("Could not safely locate the existing tune block; edit data.js by hand.")
    if start > 0 and lines[start - 1].strip() == "":
        start -= 1
    del lines[start:end + 1]
    out = "\n".join(lines)
    out = re.sub(r"(window\.TUNES = \[)\s*,", r"\1", out)
    out = re.sub(r",(\s*\];)", r"\1", out)
    return out


def label_for_export(path, stem, title):
    """Chip label for a piano/bass export. Meaningful file names win
    ('Level 1 - Root Notes' -> 'Root Notes'); machine names fall back to
    the movement title inside the file ('level1_<tune> melody (Concert)'
    -> 'Comping — L1 Right Hand Guide Tones (Swing)' -> the real name)."""
    fname = label_from_filename(stem, title)
    machiney = ("_" in stem) or not fname or re.match(r"(?i)^(melody|concert)\b", fname)
    if machiney:
        try:
            with open(path, encoding="utf-8") as f:
                head = f.read(4000)
            m = re.search(r"<movement-title>(.*?)</movement-title>", head, re.S)
            if m:
                t = re.sub(r"^.*?[—–-]\s*", "", m.group(1)).strip()
                t = t.split("·")[0].strip()
                t = re.sub(r"^L\s*\d+\s*", "", t)
                t = re.sub(r"\s*\(.*?\)\s*$", "", t).strip()
                if t:
                    return t
        except Exception:
            pass
    return fname or stem


def list_xml(folder):
    if not os.path.isdir(folder):
        return []
    names = [n for n in os.listdir(folder) if os.path.splitext(n)[1].lower() in XML_EXTS]
    return sorted(names, key=numeric_key)


def title_case(stem):
    return re.sub(r"[-_]+", " ", stem).strip().title()


def js_str(s):
    return json.dumps(s, ensure_ascii=False)


def main():
    ap = argparse.ArgumentParser(description="Add a tune from a source folder.")
    ap.add_argument("src", help="folder laid out per tools/ADDING-A-TUNE.md")
    ap.add_argument("--title", default=None, help="tune title (default: folder name)")
    ap.add_argument("--slug", default=None, help="id used in links and file names")
    ap.add_argument("--key", default="EDIT ME")
    ap.add_argument("--tempo", default="EDIT ME")
    ap.add_argument("--feel", default="EDIT ME")
    ap.add_argument("--form", default="EDIT ME")
    ap.add_argument("--replace", action="store_true",
                    help="replace the tune if it already exists, without asking")
    args = ap.parse_args()

    src = os.path.abspath(args.src.strip('"'))
    if not os.path.isdir(src):
        sys.exit("Not a folder: " + src)
    title = args.title or os.path.basename(src)
    slug = args.slug or slugify(title)

    data_path = os.path.join(ROOT, "js", "data.js")
    with open(data_path, encoding="utf-8") as f:
        data_src = f.read()
    if re.search(r'id:\s*"%s"' % re.escape(slug), data_src):
        if not args.replace:
            print('A tune with id "%s" is already in the app.' % slug)
            print("Replacing it deletes its block in js/data.js, INCLUDING any words")
            print("you have written there, plus its score files and copied audio.")
            ans = input("Replace it? [y/N] ").strip().lower()
            if ans not in ("y", "yes"):
                sys.exit("Nothing changed. Use --slug to add it under another id instead.")
        data_src = remove_tune_block(data_src, slug)
        shutil.rmtree(os.path.join(ROOT, "js", "scores", slug), ignore_errors=True)
        adir = os.path.join(ROOT, "audio")
        if os.path.isdir(adir):
            for n in os.listdir(adir):
                if n.startswith(slug + "-"):
                    os.remove(os.path.join(adir, n))
        print("Removed the existing %s; rebuilding it.\n" % slug)

    made = []          # progress notes for the summary
    melody_entries = []
    solo_entries = []
    sample_entries = {}
    study_entries = []
    piano_entries = []
    bass_entries = []
    backing_entries = []
    listening_entries = []
    playalong_file = None

    # ---- audio first (playalong presence decides solo playalong flags) ----
    audio_dir = find_dir(src, "audio", "recordings")
    if os.path.isdir(audio_dir):
        os.makedirs(os.path.join(ROOT, "audio"), exist_ok=True)
        for name in sorted(os.listdir(audio_dir)):
            stem, ext = os.path.splitext(name)
            if ext.lower() not in AUDIO_EXTS:
                continue
            dest_name = "%s-%s%s" % (slug, slugify(stem), ext.lower())
            shutil.copy2(os.path.join(audio_dir, name), os.path.join(ROOT, "audio", dest_name))
            rel = "audio/" + dest_name
            low = stem.lower()
            if low.startswith("backing"):
                backing_entries.append(rel)
            elif low.startswith("playalong"):
                playalong_file = rel
            else:
                listening_entries.append((rel, title_case(stem)))
            made.append("audio  " + dest_name)

    def yt_link(label):
        q = re.sub(r"[^a-zA-Z0-9 ]", "", label + " " + title).lower().split()
        return "https://www.youtube.com/results?search_query=" + "+".join(q)

    # ---- melody: Melody.musicxml is the plain head, others are statements --
    melody_dir = find_dir(src, "melody", "melodies")
    for name in list_xml(melody_dir):
        stem = os.path.splitext(name)[0]
        path = os.path.join(melody_dir, name)
        if stem.lower().startswith("melody") and not any(e["id"] == "study-melody" for e in melody_entries):
            gen_transposed(path, "study-melody", slug)
            melody_entries.append({"id": "study-melody", "label": "Melody", "guidance": "melody"})
            made.append("melody study-melody-{concert,bb,eb,bass}  (from %s)" % name)
        else:
            sid = "melody-" + slugify(label_from_filename(stem, title))
            gen_transposed(path, sid, slug)
            melody_entries.append({"id": sid, "label": label_from_filename(stem, title),
                                   "playalong": bool(playalong_file)})
            made.append("melody %s-{concert,bb,eb,bass}  (from %s)" % (sid, name))

    # ---- reference solos, concert sources ----
    solos_dir = find_dir(src, "solos", "transcriptions")
    for name in list_xml(solos_dir):
        stem = os.path.splitext(name)[0]
        lab = label_from_filename(stem, title)
        sid = "solo-" + slugify(lab)
        gen_transposed(os.path.join(solos_dir, name), sid, slug)
        solo_entries.append({"id": sid, "label": lab + " solo", "playalong": bool(playalong_file)})
        made.append("solo   %s-{concert,bb,eb,bass}  (from %s)" % (sid, name))

    # ---- per-instrument sample solos, wrapped as supplied. The instrument
    # is read out of the file name ('Developed_Solo_Alto_Saxophone' ->
    # Alto Sax), so the generator apps' names work unchanged. ----
    INSTRUMENT_ALIASES = [("alto", "Alto Sax"), ("trumpet", "Trumpet"),
                          ("clarinet", "Clarinet"), ("trombone", "Trombone"),
                          ("piano", "Piano"), ("bass", "Bass")]
    samples_dir = find_dir(src, "samples", "sample solos", "sample solo")
    for name in list_xml(samples_dir):
        stem = os.path.splitext(name)[0].strip()
        squashed = re.sub(r"[^a-z]", "", stem.lower())
        inst = next((full for key, full in INSTRUMENT_ALIASES if key in squashed), None)
        if inst is None:
            made.append("WARNING: samples/%s matches no instrument in %s; skipped" % (name, KNOWN_INSTRUMENTS))
            continue
        if inst in sample_entries:
            made.append("WARNING: samples/%s duplicates the %s sample; skipped" % (name, inst))
            continue
        sid = "sample-" + slugify(inst)
        wrap_as_engraved(os.path.join(samples_dir, name), slug, sid)
        sample_entries[inst] = sid
        made.append("sample %s  (for %s, from %s)" % (sid, inst, name))

    # ---- study aids, concert sources. The four classic types get their
    # canonical labels and order; ANY other sheet in study/ (Arpeggios,
    # Romans, ...) becomes an extra Theory chip labelled from its file name.
    CANON = {"chords": "Chords", "guidetones": "Guide tones",
             "chordscales": "Chord scales", "keycentres": "Key centres"}
    study_dir = find_dir(src, "study", "theory", "study aids")
    found = []
    for name in list_xml(study_dir):
        stem = re.sub(r"\(.*?\)", "", os.path.splitext(name)[0]).strip()
        squashed = re.sub(r"[^a-z0-9]", "", stem.lower())
        stype = next((k for k in sorted(STUDY_TYPES, key=len, reverse=True)
                      if squashed.startswith(k)), None) or squashed
        if not stype or any(f[0] == stype for f in found):
            continue
        if stype.startswith("melody"):
            # the lead sheet analyser also emits a melody companion; the head
            # belongs in melody/, and study-melody ids would collide with it
            made.append("skipped study/%s (melody belongs in melody/)" % name)
            continue
        label = CANON.get(stype, title_case(stem))
        found.append((stype, label, name))
    found.sort(key=lambda f: (STUDY_TYPES.index(f[0]) if f[0] in STUDY_TYPES else 99, f[1]))
    for stype, label, name in found:
        gen_transposed(os.path.join(study_dir, name), "study-" + stype, slug)
        study_entries.append({"type": stype, "label": label})
        made.append("study  study-%s-{concert,bb,eb,bass}  (from %s)" % (stype, name))

    # ---- graded piano and bass exports, as engraved ----
    kind_dirs = {
        "piano": find_dir(src, "piano", "piano comping", "comping", "piano voicings", "voicings"),
        "bass": find_dir(src, "bass", "bass lines", "walking bass", "basslines"),
    }
    for kind, entries in (("piano", piano_entries), ("bass", bass_entries)):
        kdir = kind_dirs[kind]
        for i, name in enumerate(list_xml(kdir), start=1):
            sid = "%s-%d" % (kind, i)
            wrap_as_engraved(os.path.join(kdir, name), slug, sid)
            entry = {"id": sid,
                     "label": label_for_export(os.path.join(kdir, name),
                                               os.path.splitext(name)[0], title)}
            if kind == "bass":
                entry["desc"] = "EDIT ME: explain this variant and how to practise it."
            entries.append(entry)
            made.append("%s  %s  (%s)" % (kind, sid, entry["label"]))

    if not (melody_entries or solo_entries or study_entries or piano_entries
            or bass_entries or listening_entries):
        sys.exit("Nothing found to add. Check the folder layout against tools/ADDING-A-TUNE.md.")

    # ---- build the data.js block ----
    L = []
    L.append("  {")
    L.append("    id: %s," % js_str(slug))
    L.append("    title: %s," % js_str(title))
    L.append("    key: %s," % js_str(args.key))
    L.append("    tempo: %s," % js_str(args.tempo))
    L.append("    feel: %s," % js_str(args.feel))
    L.append("    form: %s," % js_str(args.form))
    L.append('    shed: "EDIT ME: what to work on this week, one or two sentences.",')
    if playalong_file:
        L.append("    playalong: {")
        L.append("      file: %s," % js_str(playalong_file))
        L.append('      caption: "EDIT ME: name the recording students play along with."')
        L.append("    },")
    L.append("    scores: {")
    if melody_entries:
        L.append("      melody: [")
        for m in melody_entries:
            bits = ["id: " + js_str(m["id"]), "label: " + js_str(m["label"])]
            if m.get("guidance"):
                bits.append("guidance: " + js_str(m["guidance"]))
            if m.get("playalong"):
                bits.append("playalong: true")
            L.append("        { %s }," % ", ".join(bits))
        L[-1] = L[-1].rstrip(",")
        L.append("      ],")
    if solo_entries:
        L.append("      solos: [")
        for r in solo_entries:
            bits = ["id: " + js_str(r["id"]), "label: " + js_str(r["label"])]
            if r.get("playalong"):
                bits.append("playalong: true")
            L.append("        { %s }," % ", ".join(bits))
        L[-1] = L[-1].rstrip(",")
        L.append("      ],")
    if sample_entries:
        L.append("      samples: {")
        for inst, sid in sample_entries.items():
            L.append("        %s: %s," % (js_str(inst), js_str(sid)))
        L[-1] = L[-1].rstrip(",")
        L.append("      },")
    if study_entries:
        L.append("      study: [")
        for s in study_entries:
            L.append("        { type: %s, label: %s }," % (js_str(s["type"]), js_str(s["label"])))
        L[-1] = L[-1].rstrip(",")
        L.append("      ],")
    if piano_entries:
        L.append("      piano: [")
        for p in piano_entries:
            L.append("        { id: %s, label: %s }," % (js_str(p["id"]), js_str(p["label"])))
        L[-1] = L[-1].rstrip(",")
        L.append("      ],")
    if bass_entries:
        L.append("      bass: [")
        for b in bass_entries:
            L.append("        { id: %s, label: %s," % (js_str(b["id"]), js_str(b["label"])))
            L.append("          desc: %s }," % js_str(b["desc"]))
        L[-1] = L[-1].rstrip(",")
        L.append("      ]")
    if L[-1].endswith(","):
        L[-1] = L[-1].rstrip(",")
    L.append("    },")
    L.append("    /* EDIT ME: write the practice paragraph for each tab you use.")
    L.append("       Empty text hides the box. */")
    L.append("    guidance: {")
    gkeys = []
    if melody_entries:
        gkeys.append("melody")
    if solo_entries or sample_entries:
        gkeys.append("solos")
    gkeys += [s["type"] for s in study_entries]
    if piano_entries:
        gkeys.append("piano")
    if listening_entries:
        gkeys.append("listen")
    for k in gkeys:
        L.append('      %s: "",' % js_str(k))
    if gkeys:
        L[-1] = L[-1].rstrip(",")
    L.append("    },")
    L.append("    backing: [")
    for i, rel in enumerate(backing_entries, start=1):
        L.append("      { file: %s, label: %s }," % (js_str(rel), js_str("Backing %d" % i)))
    if backing_entries:
        L[-1] = L[-1].rstrip(",")
    L.append("    ],")
    L.append("    /* EDIT ME: for each recording, write sig = why the artist matters. */")
    L.append("    listening: [")
    for rel, lab in listening_entries:
        L.append("      { file: %s,\n        link: %s, label: %s, sig: \"\" },"
                 % (js_str(rel), js_str(yt_link(lab)), js_str(lab)))
    if listening_entries:
        L[-1] = L[-1].rstrip(",")
    L.append("    ]")
    L.append("  }")
    block = "\n".join(L)

    new_data = re.sub(r"\n\];\s*$", ",\n\n" + block.replace("\\", "\\\\") + "\n];\n", data_src)
    if new_data == data_src:
        sys.exit("Could not find the end of window.TUNES in data.js; tune block NOT inserted.")
    with open(data_path, "w", encoding="utf-8") as f:
        f.write(new_data)

    # ---- bump cache versions ----
    scores_path = os.path.join(ROOT, "js", "scores.js")
    with open(scores_path, encoding="utf-8") as f:
        scores_src = f.read()
    m = re.search(r'var SCORE_V = "(\d+)"', scores_src)
    if m:
        with open(scores_path, "w", encoding="utf-8") as f:
            f.write(scores_src.replace(m.group(0), 'var SCORE_V = "%d"' % (int(m.group(1)) + 1)))
    index_path = os.path.join(ROOT, "index.html")
    with open(index_path, encoding="utf-8") as f:
        index_src = f.read()
    m = re.search(r"\?v=(\d+)", index_src)
    if m:
        old = int(m.group(1))
        with open(index_path, "w", encoding="utf-8") as f:
            f.write(index_src.replace("?v=%d" % old, "?v=%d" % (old + 1)))

    print("\nAdded tune %s (id %s)\n" % (js_str(title), slug))
    for line in made:
        print("  " + line)
    print("\nNext steps:")
    print("  1. Open js/data.js and fill in every EDIT ME (key, tempo, feel, form,")
    print("     shed, captions, bass descriptions, listening sig paragraphs) and the")
    print("     guidance paragraphs for each tab. Or start a Claude session in the")
    print('     combo folder and say: "Write all the EDIT ME text for %s in' % js_str(title))
    print('     js/data.js, matching the Autumn Leaves style." Then read and adjust')
    print("     what it wrote; it is teaching text, so it should sound like you.")
    print("  2. Double-click index.html and check every tab of the new tune.")
    print("  3. Labels came from file names; rename any that read oddly in data.js.")


if __name__ == "__main__":
    main()
