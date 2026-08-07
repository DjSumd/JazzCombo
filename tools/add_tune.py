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
as engraved.

SAFETY: phase 1 runs the COMPLETE pipeline for every source into memory
(including the export step, which can fail on files that merely parse) and
copies every audio file into a staging folder, BEFORE anything in the app
is deleted or written. A bad file stops the run while the app is exactly
as it was. The teacher's words live in js/words/<slug>.js, which this
script creates once and never deletes or overwrites.
"""
import argparse, copy, json, os, re, shutil, sys, time, unicodedata, zipfile

TOOLS = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(TOOLS)
sys.path.insert(0, TOOLS)

from engrave import normalise  # noqa: E402
from music21 import converter, clef, stream, interval, layout, harmony  # noqa: E402
from music21 import key as m21key, tempo as m21tempo  # noqa: E402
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
XML_EXTS = {".musicxml", ".xml", ".mxl"}
NOTATION_SOURCE_EXTS = {".mscz", ".mscx", ".sib", ".mus", ".musx", ".xpr"}
STAGE = os.path.join(TOOLS, ".staging")

# Stock explanations for the graded bass levels. The walking-bass generator
# emits the same curriculum for every tune, so the concept text is shared;
# tune-specific colour goes in js/words/<slug>.js, which overrides these.
DEFAULT_BASS_DESCS = [
    ("rootnotes", "The foundation. Play the root of each chord in crotchets, four to the bar. It sounds simple, but this is the whole job in miniature: naming the harmony and locking the time. Aim for a big, even sound and place every note squarely with the metronome or backing track before you move on."),
    ("2feel", "The classic two feel: roots and fifths in minims, the sound of a band playing the head or an early chorus. The space is the point. Feel the bar in two, land the root on beat one, and let the fifth carry you across to the next change. This is the feel you will use most on a gig."),
    ("chromaticapproachtwofeel", "Still in two, but the end of the bar now walks into the next chord by step or semitone. The approach note is what makes a bass line feel inevitable: the ear hears where the harmony is going a beat before it arrives. Notice how every approach resolves onto the new root on beat one."),
    ("twofeelchromaticapproach", "Still in two, but the end of the bar now walks into the next chord by step or semitone. The approach note is what makes a bass line feel inevitable: the ear hears where the harmony is going a beat before it arrives. Notice how every approach resolves onto the new root on beat one."),
    ("embellishedtwofeel", "A two feel with personality: skips, pickups and ghost notes (the x noteheads) that decorate the line without breaking the feel. This is how the great bassists make a simple feel groove hard. Keep the roots on beat one rock solid; the decoration is seasoning, not the meal."),
    ("chordtonewalking", "Your first true walking line: four crotchets a bar built from chord tones, the root, third and fifth. The line now moves, but every note still spells the chord. Say the chord names out loud as you play so your hands connect the shapes to the sounds."),
    ("diatonicscales", "Walking with scale steps: the line moves through each chord's scale, mostly by step. Stepwise motion is what makes a walking line sing rather than leap about, and the scale often delivers you to the next root exactly on time. Listen for how smooth this version sounds next to the chord tone walk."),
    ("chromaticapproach", "Full walking with chromatic approach notes: beat four aims a semitone above or below the next root. This is the single most important walking device in jazz. A note from outside the key, placed on the weak beat and resolved on the barline, is precisely what makes a line sound like jazz rather than an exercise."),
    ("bebopwalk", "The complete language: chord tones, scale steps and chromatic approaches mixed freely, four to the bar. This is the sound of Ray Brown, Paul Chambers and Sam Jones. Analyse it a bar at a time, name which device each note is, then steal the moves for your own lines."),
    ("embellishedswing", "A full bebop walk plus the expressive extras: triplet fills, skips and pickup figures. This is performance level playing, the line a professional would actually play on a bandstand. Learn it after the earlier levels feel easy, and use the ornaments sparingly, like accents in speech."),
    ("bossanova", "The Latin feel: a dotted crotchet plus quaver pattern on roots and fifths, played with straight quavers, never swung. Keep the pattern soft, even and hypnotic, and resist the urge to walk; the groove lives in the repetition."),
]


def slugify(text):
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    text = re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()
    return text or "tune"


def to_xml(score):
    return GeneralObjectExporter(score).parse().decode("utf-8")


def read_source_xml(path):
    """The MusicXML text of a source file. Handles MuseScore's compressed
    .mxl export (a zip holding the real .xml) as well as plain files."""
    if path.lower().endswith(".mxl"):
        with zipfile.ZipFile(path) as z:
            names = [n for n in z.namelist()
                     if n.lower().endswith((".xml", ".musicxml"))
                     and not n.startswith("META-INF")]
            if not names:
                raise ValueError("no MusicXML inside the .mxl archive")
            return z.read(names[0]).decode("utf-8", "replace")
    with open(path, encoding="utf-8") as f:
        return f.read()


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
    full bar of leading rests (at least a beat) followed only by notes.
    Chord symbols are skipped: they sit in notesAndRests but carry no time,
    and counting one as a note would defeat the leading-rest rule."""
    part = score.parts[0]
    m1 = part.getElementsByClass(stream.Measure).first()
    if m1 is None:
        return False
    events = [e for e in m1.notesAndRests if not isinstance(e, harmony.Harmony)]
    first = events[0] if events else None
    if first is not None and first.isRest and getattr(first.style, "hideObjectOnPrint", False):
        return True
    try:
        if float(m1.duration.quarterLength) < float(m1.barDuration.quarterLength) - 0.25:
            return True
    except Exception:
        pass
    lead, saw_note, rest_after_note = 0.0, False, False
    for e in events:
        if e.isRest:
            if saw_note:
                rest_after_note = True
            else:
                lead += float(e.quarterLength)
        else:
            saw_note = True
    return saw_note and not rest_after_note and lead >= 1.0


def simplify_spelling(s, warnings, part_label):
    """After a raw-interval transposition, fold impossible key signatures
    (8 sharps is not a key) to the flat side and respell double accidentals
    (F double sharp becomes G), in notes and chord symbols alike. Concert E,
    B and F sharp tunes otherwise give the Bb/Eb readers unreadable parts.

    The fold is one whole-part respell (a diminished-second transposition),
    so it only runs when EVERY key signature in the part is extreme; a chart
    that modulates between a normal key and an extreme one gets a warning
    instead, because folding would wreck the normal section."""
    sigs = [ks.sharps for ks in s.recurse().getElementsByClass(m21key.KeySignature)
            if ks.sharps is not None]
    if sigs and all(abs(v) > 6 for v in sigs):
        iv = interval.Interval("d2" if sigs[0] > 0 else "-d2")
        s = s.transpose(iv)
    elif any(abs(v) > 6 for v in sigs):
        warnings.append("The %s part modulates into an extreme key (%s sharps/flats) "
                        "that cannot be auto-respelled. Consider re-exporting the "
                        "concert source in a different key."
                        % (part_label, max(abs(v) for v in sigs)))
    for n in s.recurse().notes:
        if isinstance(n, harmony.Harmony):
            continue
        for p in n.pitches:
            if p.accidental is not None and abs(p.accidental.alter) > 1:
                p.getEnharmonic(inPlace=True)
    # A chord symbol with a double-accidental root is respelled by moving the
    # WHOLE symbol a diminished second (0 semitones), which keeps root, bass
    # and realised pitches coherent. Overriding only the root would export a
    # wrong slash chord (G7/F sharp sharp with a spurious inversion).
    for h in s.recurse().getElementsByClass(harmony.ChordSymbol):
        try:
            r = h.root()
            if r is not None and r.accidental is not None and abs(r.accidental.alter) > 1:
                h.transpose(interval.Interval("d2" if r.accidental.alter > 0 else "-d2"),
                            inPlace=True)
        except Exception:
            pass
    return s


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


def first_system_count(xml):
    """How many bars the file's own breaks put in the first system, or None
    if the file has no system breaks. Used to ship the pickup verdict for
    as-engraved files so the app never has to guess."""
    first_part = xml.split("</part>")[0]
    measures = re.split(r"<measure[ >]", first_part)[1:]
    for i, m in enumerate(measures):
        if i == 0:
            continue
        if 'new-system="yes"' in m or 'new-page="yes"' in m:
            return i
    return None


def build_transposed(base, id_prefix, warnings, label):
    """Run the COMPLETE pipeline for one concert source into memory:
    [(score_id, xml, anac)] for all four transpositions. Raises stay inside
    phase 1, where nothing has been deleted yet."""
    out = []
    anac = detect_anacrusis(base)
    for tkey, iv in TRANSPOSITIONS:
        s = copy.deepcopy(base)
        if iv is not None:
            s = s.transpose(interval.Interval(iv))
            s = simplify_spelling(s, warnings, "%s (%s)" % (label, tkey))
        if tkey == "bass":
            set_bass_clef(s)
        normalise(s)
        relayout(s, anac)
        out.append(("%s-%s" % (id_prefix, tkey), to_xml(s), anac))
    return out, anac


def clean_as_engraved(xml):
    """Keep the file exactly as engraved, minus page chrome. Page breaks
    become system breaks because the app ignores page breaks."""
    xml = re.sub(r"<credit[ >].*?</credit>", "", xml, flags=re.S)
    xml = re.sub(r"<movement-title>.*?</movement-title>", "", xml, flags=re.S)
    xml = re.sub(r"<work>.*?</work>", "", xml, flags=re.S)
    xml = re.sub(r'\s*page-number="[^"]*"', "", xml)
    return xml.replace('new-page="yes"', 'new-system="yes"')


def wrap(slug, score_id, xml, anac=None):
    """Write the wrapped score. When the pickup verdict is known it ships
    with the file (SCORES_META), so the app lays out from fact rather than
    guessing again in the browser."""
    out_dir = os.path.join(ROOT, "js", "scores", slug)
    os.makedirs(out_dir, exist_ok=True)
    path = os.path.join(out_dir, score_id + ".js")
    lines = (
        'window.SCORES = window.SCORES || {};\n'
        'window.SCORES[%s] = window.SCORES[%s] || {};\n'
        'window.SCORES[%s][%s] = %s;\n'
        % (json.dumps(slug), json.dumps(slug), json.dumps(slug),
           json.dumps(score_id), json.dumps(xml))
    )
    if anac is not None:
        lines += (
            'window.SCORES_META = window.SCORES_META || {};\n'
            'window.SCORES_META[%s] = window.SCORES_META[%s] || {};\n'
            'window.SCORES_META[%s][%s] = { anac: %s };\n'
            % (json.dumps(slug), json.dumps(slug), json.dumps(slug),
               json.dumps(score_id), "true" if anac else "false")
        )
    with open(path, "w", encoding="utf-8") as f:
        f.write(lines)
    return path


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
    exactly '  {' and closing line exactly '  }' or '  },').
    Returns (new_text, removed_block)."""
    lines = text.split("\n")
    idline = next((i for i, l in enumerate(lines)
                   if re.search(r'id:\s*"%s"' % re.escape(slug), l)), None)
    if idline is None:
        return text, ""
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
    removed = "\n".join(lines[start:end + 1])
    del lines[start:end + 1]
    out = "\n".join(lines)
    out = re.sub(r"(window\.TUNES = \[)\s*,", r"\1", out)
    out = re.sub(r",(\s*\];)", r"\1", out)
    return out, removed


def label_for_export(path, stem, title):
    """Chip label for a piano/bass export. Meaningful file names win
    ('Level 1 - Root Notes' -> 'Root Notes'); machine names fall back to
    the movement title inside the file."""
    fname = label_from_filename(stem, title)
    machiney = ("_" in stem) or not fname or re.match(r"(?i)^(melody|concert)\b", fname)
    if machiney:
        try:
            head = read_source_xml(path)[:4000]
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


def list_xml(folder, warnings):
    if not os.path.isdir(folder):
        return []
    names = []
    for n in os.listdir(folder):
        ext = os.path.splitext(n)[1].lower()
        if ext in XML_EXTS:
            names.append(n)
        elif ext in NOTATION_SOURCE_EXTS:
            warnings.append("%s\\%s is a notation program's own file, not MusicXML. "
                            "Open it and export as MusicXML, then rerun."
                            % (os.path.basename(folder), n))
        elif os.path.isfile(os.path.join(folder, n)):
            warnings.append("%s\\%s was skipped (not a MusicXML file)."
                            % (os.path.basename(folder), n))
    return sorted(names, key=numeric_key)


def title_case(stem):
    return re.sub(r"[-_]+", " ", stem).strip().title()


def js_str(s):
    return json.dumps(s, ensure_ascii=False)


def nice_key_name(k):
    """music21 key -> 'G minor' / 'B flat major' in the app's house style."""
    tonic = k.tonic.name.replace("-", " flat").replace("#", " sharp")
    return "%s %s" % (tonic, k.mode)


def bass_desc_for(label):
    squashed = re.sub(r"[^a-z0-9]", "", label.lower())
    best = ""
    best_len = 0
    for key, text in DEFAULT_BASS_DESCS:
        if key in squashed and len(key) > best_len:
            best, best_len = text, len(key)
    return best  # "" when unknown; the app hides empty explanations


def main():
    ap = argparse.ArgumentParser(description="Add a tune from a source folder.")
    ap.add_argument("src", help="folder laid out per tools/ADDING-A-TUNE.md")
    ap.add_argument("--title", default=None, help="tune title (default: folder name)")
    ap.add_argument("--slug", default=None, help="id used in links and file names")
    ap.add_argument("--key", default=None)
    ap.add_argument("--tempo", default=None)
    ap.add_argument("--feel", default=None)
    ap.add_argument("--form", default=None)
    ap.add_argument("--replace", action="store_true",
                    help="replace the tune if it already exists, without asking")
    args = ap.parse_args()

    src = os.path.abspath(args.src.strip('"'))
    if not os.path.isdir(src):
        sys.exit("Not a folder: " + src)
    title = args.title or os.path.basename(src)
    slug = args.slug or slugify(title)
    title_slug_prefix = slugify(title) + "-"

    data_path = os.path.join(ROOT, "js", "data.js")
    with open(data_path, encoding="utf-8") as f:
        data_src = f.read()

    warnings = []
    errors = []

    # =====================================================================
    # PHASE 1: read, parse, transform and stage EVERYTHING before touching
    # the app. The export step runs here too (files can parse yet fail to
    # export), and audio is fully copied to a staging folder (a locked or
    # cloud-placeholder file fails here, not after deletion). A failure in
    # this phase leaves the app exactly as it was.
    # =====================================================================
    KNOWN_DIRS = {
        "audio": ("audio", "recordings"),
        "melody": ("melody", "melodies"),
        "solos": ("solos", "transcriptions"),
        "samples": ("samples", "sample solos", "sample solo"),
        "study": ("study", "theory", "study aids"),
        "piano": ("piano", "piano comping", "comping", "piano voicings", "voicings"),
        "bass": ("bass", "bass lines", "walking bass", "basslines"),
    }
    dirs = {k: find_dir(src, *names) for k, names in KNOWN_DIRS.items()}
    matched = {os.path.basename(d).lower() for d in dirs.values() if d}
    for d in sorted(os.listdir(src)):
        p = os.path.join(src, d)
        if os.path.isdir(p) and d.lower() not in matched:
            warnings.append('Folder "%s" matches no known section and was IGNORED. '
                            "Known names: Melody, Solos, Sample Solos, Study (or Theory), "
                            "Piano Comping, Bass Lines, Audio." % d)

    def friendly_error(folder_key, name, e):
        errors.append("%s\\%s could not be used.\n"
                      "      Re-export it from the program that made it and rerun.\n"
                      "      (Technical reason: %s)"
                      % (os.path.basename(dirs[folder_key]) or folder_key, name,
                         str(e).strip().split("\n")[0][:140]))

    def parse_source(folder_key, name):
        try:
            return converter.parse(os.path.join(dirs[folder_key], name))
        except Exception as e:
            friendly_error(folder_key, name, e)
            return None

    def read_engraved(folder_key, name):
        try:
            xml = read_source_xml(os.path.join(dirs[folder_key], name))
            if "<score-partwise" not in xml and "<score-timewise" not in xml:
                raise ValueError("no MusicXML score inside the file")
            return xml
        except Exception as e:
            friendly_error(folder_key, name, e)
            return None

    # ---- audio: full copy into staging NOW, so a file that cannot be read
    # (locked, cloud placeholder, permissions) fails before any deletion ----
    shutil.rmtree(STAGE, ignore_errors=True)
    os.makedirs(STAGE, exist_ok=True)
    audio_files = []       # (source name, stem, ext, staged path)
    if os.path.isdir(dirs["audio"]):
        for name in sorted(os.listdir(dirs["audio"])):
            stem, ext = os.path.splitext(name)
            if ext.lower() not in AUDIO_EXTS:
                if os.path.isfile(os.path.join(dirs["audio"], name)):
                    warnings.append("Audio\\%s was skipped (not %s)."
                                    % (name, "/".join(sorted(e[1:] for e in AUDIO_EXTS))))
                continue
            staged = os.path.join(STAGE, name)
            try:
                shutil.copy2(os.path.join(dirs["audio"], name), staged)
            except Exception as e:
                friendly_error("audio", name, e)
                continue
            audio_files.append((name, stem, ext.lower(), staged))
    has_playalong = any(s.lower().startswith("playalong") for _, s, _, _ in audio_files)

    # ---- melody: full pipeline into memory ----
    generated = {}         # id_prefix -> [(score_id, xml, anac)]
    melody_sources = []    # (name, kind, id_prefix hint, parsed base)
    plain_seen = False
    for name in list_xml(dirs["melody"], warnings):
        stem = os.path.splitext(name)[0]
        base = parse_source("melody", name)
        if base is None:
            continue
        if stem.lower().startswith("melody") and not plain_seen:
            plain_seen = True
            melody_sources.append((name, "plain", base))
        else:
            melody_sources.append((name, "artist", base))

    solo_sources = []
    for name in list_xml(dirs["solos"], warnings):
        base = parse_source("solos", name)
        if base is not None:
            solo_sources.append((name, base))

    INSTRUMENT_ALIASES = [("alto", "Alto Sax"), ("trumpet", "Trumpet"),
                          ("clarinet", "Clarinet"), ("trombone", "Trombone"),
                          ("piano", "Piano"), ("bass", "Bass")]
    sample_sources = {}
    for name in list_xml(dirs["samples"], warnings):
        stem = os.path.splitext(name)[0].strip()
        squashed = re.sub(r"[^a-z]", "", stem.lower())
        inst = next((full for key_, full in INSTRUMENT_ALIASES if key_ in squashed), None)
        if inst is None:
            warnings.append("samples\\%s matches no instrument in %s; skipped"
                            % (name, KNOWN_INSTRUMENTS))
            continue
        if inst in sample_sources:
            warnings.append("samples\\%s duplicates the %s sample; skipped" % (name, inst))
            continue
        xml = read_engraved("samples", name)
        if xml is not None:
            sample_sources[inst] = (name, xml)

    CANON = {"chords": "Chords", "guidetones": "Guide tones",
             "chordscales": "Chord scales", "keycentres": "Key centres"}
    study_sources = []
    seen_types = set()
    for name in list_xml(dirs["study"], warnings):
        stem = re.sub(r"\(.*?\)", "", os.path.splitext(name)[0]).strip()
        squashed = re.sub(r"[^a-z0-9]", "", stem.lower())
        stype = next((k for k in sorted(STUDY_TYPES, key=len, reverse=True)
                      if squashed.startswith(k)), None) or squashed
        if not stype or stype in seen_types:
            continue
        if stype.startswith("melody"):
            warnings.append("skipped study\\%s (melody belongs in melody\\)" % name)
            continue
        base = parse_source("study", name)
        if base is None:
            continue
        seen_types.add(stype)
        study_sources.append((stype, CANON.get(stype, title_case(stem)), name, base))
    study_sources.sort(key=lambda f: (STUDY_TYPES.index(f[0]) if f[0] in STUDY_TYPES else 99, f[1]))

    engraved_sources = {"piano": [], "bass": []}
    for kind in ("piano", "bass"):
        for name in list_xml(dirs[kind], warnings):
            xml = read_engraved(kind, name)
            if xml is None:
                continue
            path = os.path.join(dirs[kind], name)
            engraved_sources[kind].append(
                (name, label_for_export(path, os.path.splitext(name)[0], title), xml))

    # ---- run the FULL transform pipeline in memory (this is where files
    # that parse but cannot be transposed or exported fail, safely) ----
    made = []
    melody_entries = []
    solo_entries = []
    used_sids = set()

    def unique_sid(sid):
        out, n = sid, 2
        while out in used_sids:
            out = "%s-%d" % (sid, n)
            n += 1
        if out != sid:
            warnings.append("Two files wanted the id %s; the second became %s. "
                            "Rename one source file if that reads oddly." % (sid, out))
        used_sids.add(out)
        return out

    for name, kind, base in melody_sources:
        stem = os.path.splitext(name)[0]
        if kind == "plain":
            sid = unique_sid("study-melody")
            entry = {"id": sid, "label": "Melody", "guidance": "melody"}
        else:
            lab = label_from_filename(stem, title)
            sid = unique_sid("melody-" + slugify(lab))
            entry = {"id": sid, "label": lab, "guidance": sid,
                     "playalong": bool(has_playalong)}
        try:
            generated[sid], _ = build_transposed(base, sid, warnings, entry["label"])
        except Exception as e:
            friendly_error("melody", name, e)
            continue
        melody_entries.append(entry)
        made.append("melody %s-{concert,bb,eb,bass}  (from %s)" % (sid, name))

    for name, base in solo_sources:
        stem = os.path.splitext(name)[0]
        lab = label_from_filename(stem, title)
        sid = unique_sid("solo-" + slugify(lab))
        try:
            generated[sid], _ = build_transposed(base, sid, warnings, lab)
        except Exception as e:
            friendly_error("solos", name, e)
            continue
        solo_entries.append({"id": sid, "label": lab + " solo", "playalong": bool(has_playalong)})
        made.append("solo   %s-{concert,bb,eb,bass}  (from %s)" % (sid, name))

    study_entries = []
    for stype, label, name, base in study_sources:
        sid = unique_sid("study-" + stype)
        try:
            generated[sid], _ = build_transposed(base, sid, warnings, label)
        except Exception as e:
            friendly_error("study", name, e)
            continue
        study_entries.append({"type": stype, "label": label})
        made.append("study  study-%s-{concert,bb,eb,bass}  (from %s)" % (stype, name))

    engraved_ready = []    # (sid, xml, anac, made line, kind, entry)
    sample_entries = {}
    for inst, (name, xml) in sample_sources.items():
        sid = unique_sid("sample-" + slugify(inst))
        cleaned = clean_as_engraved(xml)
        fsc = first_system_count(cleaned)
        engraved_ready.append((sid, cleaned, (fsc == 5) if fsc is not None else None))
        sample_entries[inst] = sid
        made.append("sample %s  (for %s, from %s)" % (sid, inst, name))

    piano_entries = []
    bass_entries = []
    for kind, entries in (("piano", piano_entries), ("bass", bass_entries)):
        for i, (name, label, xml) in enumerate(engraved_sources[kind], start=1):
            sid = "%s-%d" % (kind, i)
            cleaned = clean_as_engraved(xml)
            fsc = first_system_count(cleaned)
            engraved_ready.append((sid, cleaned, (fsc == 5) if fsc is not None else None))
            entry = {"id": sid, "label": label}
            if kind == "bass":
                entry["desc"] = bass_desc_for(label)
            entries.append(entry)
            made.append("%s  %s  (%s)" % (kind, sid, entry["label"]))

    if errors:
        shutil.rmtree(STAGE, ignore_errors=True)
        print("\nSTOPPED before changing anything. Fix these files and rerun:\n")
        for e in errors:
            print("  - " + e)
        if warnings:
            print("\nAlso worth knowing:")
            for w in warnings:
                print("  - " + w)
        sys.exit(1)

    if not (melody_entries or solo_entries or study_entries or piano_entries
            or bass_entries or audio_files):
        shutil.rmtree(STAGE, ignore_errors=True)
        print("\nNothing found to add, and NOTHING WAS CHANGED.")
        print("Check the folder layout against tools/ADDING-A-TUNE.md.")
        if warnings:
            print("\nThese may explain it:")
            for w in warnings:
                print("  - " + w)
        sys.exit(1)

    # ---- facts the kit can work out itself (words file can override).
    # NEVER the literal string EDIT ME: that text in data.js would show to
    # students and permanently block the publish check. Unknown facts stay
    # empty; the app hides empty stats and the words file fills them in. ----
    fact_base = None
    if melody_sources:
        fact_base = melody_sources[0][2]
    elif study_sources:
        fact_base = study_sources[0][3]
    det_key, det_form, det_tempo = None, None, None
    if fact_base is not None:
        try:
            det_key = nice_key_name(fact_base.analyze("key"))
        except Exception:
            pass
        try:
            n_meas = len(fact_base.parts[0].getElementsByClass(stream.Measure))
            if detect_anacrusis(fact_base):
                n_meas -= 1
            det_form = "%d bars" % n_meas
        except Exception:
            pass
        try:
            mm = fact_base.recurse().getElementsByClass(m21tempo.MetronomeMark).first()
            if mm is not None and mm.number:
                det_tempo = "%d" % round(mm.number)
        except Exception:
            pass
    fact_key = args.key or det_key or ""
    fact_tempo = args.tempo or det_tempo or ""
    fact_feel = args.feel or ""
    fact_form = args.form or det_form or ""

    # =====================================================================
    # PHASE 2: everything is validated, transformed and staged.
    # Replacing + writing from here on uses only in-memory data and staged
    # copies, so the remaining failure modes are disk-level, not content.
    # =====================================================================
    if re.search(r'id:\s*"%s"' % re.escape(slug), data_src):
        if not args.replace:
            print('A tune with id "%s" is already in the app.' % slug)
            print("Replacing it rebuilds its scores and audio from this folder.")
            print("Your words are SAFE: they live in js/words/%s.js, which is" % slug)
            print("never touched. A backup of the old data.js block is kept too.")
            ans = input("Replace it? [y/N] ").strip().lower()
            if ans not in ("y", "yes"):
                shutil.rmtree(STAGE, ignore_errors=True)
                sys.exit("Nothing changed. Use --slug to add it under another id instead.")
        data_src, removed_block = remove_tune_block(data_src, slug)
        if removed_block:
            bdir = os.path.join(TOOLS, "backups")
            os.makedirs(bdir, exist_ok=True)
            bpath = os.path.join(bdir, "%s-data-block-%s.txt" % (slug, time.strftime("%Y%m%d-%H%M%S")))
            with open(bpath, "w", encoding="utf-8") as f:
                f.write(removed_block + "\n")
            print("Backed up the old data.js block to %s" % os.path.relpath(bpath, ROOT))
        shutil.rmtree(os.path.join(ROOT, "js", "scores", slug), ignore_errors=True)
        # Delete this tune's old audio, but NEVER a file another tune still
        # references (slug prefixes can overlap: blue / blue-monk).
        referenced_elsewhere = set(re.findall(r'"audio/([^"]+)"', data_src))
        adir = os.path.join(ROOT, "audio")
        if os.path.isdir(adir):
            for n in os.listdir(adir):
                if n.startswith(slug + "-") and n not in referenced_elsewhere:
                    os.remove(os.path.join(adir, n))
        print("Removed the existing %s scores and audio; rebuilding.\n" % slug)

    referenced_elsewhere = set(re.findall(r'"audio/([^"]+)"', data_src))

    # ---- write the scores from memory ----
    for sid, items in generated.items():
        for score_id, xml, anac in items:
            wrap(slug, score_id, xml, anac)
    for sid, xml, anac in engraved_ready:
        wrap(slug, sid, xml, anac)

    # If there is a play-along recording but no artist statement or solo to
    # pin it on, pin it on the plain melody so it is not silently invisible.
    if has_playalong and melody_entries and \
            not any(e.get("playalong") for e in melody_entries + solo_entries):
        melody_entries[0]["playalong"] = True

    # ---- move staged audio into place. Names get the tune's slug prefixed
    # (a stem already starting with the tune name is not prefixed twice),
    # and a name already used by ANOTHER tune is suffixed, never clobbered.
    backing_entries = []
    listening_entries = []
    playalong_file = None
    used_audio_names = set()
    if audio_files:
        os.makedirs(os.path.join(ROOT, "audio"), exist_ok=True)
        for name, stem, ext, staged in audio_files:
            stem_slug = slugify(stem)
            if stem_slug.startswith(title_slug_prefix.rstrip("-")):
                stem_slug = stem_slug[len(title_slug_prefix):].strip("-") or stem_slug
            dest_name = "%s-%s%s" % (slug, stem_slug, ext)
            n = 2
            while dest_name in used_audio_names or dest_name in referenced_elsewhere:
                dest_name = "%s-%s-%d%s" % (slug, stem_slug, n, ext)
                n += 1
            if n > 2:
                warnings.append("Audio name taken (by this run or another tune); "
                                "%s became %s." % (name, dest_name))
            used_audio_names.add(dest_name)
            shutil.move(staged, os.path.join(ROOT, "audio", dest_name))
            rel = "audio/" + dest_name
            low = stem.lower()
            if low.startswith("backing"):
                backing_entries.append(rel)
            elif low.startswith("playalong"):
                if playalong_file:
                    warnings.append("More than one playalong* audio file; using %s." % dest_name)
                playalong_file = rel
            else:
                listening_entries.append((rel, title_case(stem_slug.replace("-", " "))))
            made.append("audio  " + dest_name)
    shutil.rmtree(STAGE, ignore_errors=True)

    def yt_link(label):
        q = re.sub(r"[^a-zA-Z0-9 ]", "", label + " " + title).lower().split()
        return "https://www.youtube.com/results?search_query=" + "+".join(q)

    # ---- build the data.js block (structure + machine facts; the words
    # live in js/words/<slug>.js, which overrides these fields) ----
    L = []
    L.append("  {")
    L.append("    id: %s," % js_str(slug))
    L.append("    title: %s," % js_str(title))
    L.append("    key: %s," % js_str(fact_key))
    L.append("    tempo: %s," % js_str(fact_tempo))
    L.append("    feel: %s," % js_str(fact_feel))
    L.append("    form: %s," % js_str(fact_form))
    L.append('    shed: "",')
    if playalong_file:
        L.append("    playalong: {")
        L.append("      file: %s," % js_str(playalong_file))
        L.append("      link: %s," % js_str(yt_link("play along")))
        L.append('      caption: "Play along with the recording."')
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
    L.append("    backing: [")
    for i, rel in enumerate(backing_entries, start=1):
        L.append("      { file: %s, label: %s }," % (js_str(rel), js_str("Backing %d" % i)))
    if backing_entries:
        L[-1] = L[-1].rstrip(",")
    L.append("    ],")
    L.append("    listening: [")
    for rel, lab in listening_entries:
        L.append("      { file: %s,\n        link: %s, label: %s, sig: \"\" },"
                 % (js_str(rel), js_str(yt_link(lab)), js_str(lab)))
    if listening_entries:
        L[-1] = L[-1].rstrip(",")
    L.append("    ]")
    L.append("  }")
    block = "\n".join(L)

    # Insert before the closing ];  -- with no leading comma when the array
    # is empty (a leading comma there makes TUNES[0] undefined and crashes
    # the app on the first click).
    m = re.search(r"\n(\s*)\];\s*$", data_src)
    if not m:
        sys.exit("Could not find the end of window.TUNES in data.js; tune block NOT inserted.")
    before = data_src[:m.start()]
    array_is_empty = re.search(r"window\.TUNES\s*=\s*\[\s*$", before.rstrip())
    joiner = "\n\n" if array_is_empty else ",\n\n"
    new_data = before + joiner + block + "\n];\n"
    with open(data_path, "w", encoding="utf-8") as f:
        f.write(new_data)

    # ---- the words file: created once, NEVER overwritten or deleted ----
    words_dir = os.path.join(ROOT, "js", "words")
    os.makedirs(words_dir, exist_ok=True)
    words_path = os.path.join(words_dir, slug + ".js")
    words_created = False
    gkeys = []
    if melody_entries:
        gkeys.append("melody")
        gkeys += [m["guidance"] for m in melody_entries[1:] if m.get("guidance")]
    if solo_entries or sample_entries:
        gkeys.append("solos")
    gkeys += [s["type"] for s in study_entries]
    if piano_entries:
        gkeys.append("piano")
    if listening_entries:
        gkeys.append("listen")
    if not os.path.exists(words_path):
        W = []
        W.append("/* The words for %s. Everything you write lives here, safely" % title)
        W.append("   outside the machine-managed data.js: re-running the tune kit NEVER")
        W.append("   touches this file. Any field left as \"\" falls back to data.js.")
        W.append("   Search for EDIT ME to find what still needs writing (unfinished")
        W.append("   EDIT ME fields are hidden from students automatically). */")
        W.append("window.WORDS = window.WORDS || {};")
        W.append("window.WORDS[%s] = {" % js_str(slug))
        W.append("  /* Facts in the tune header. Key, tempo and bar count were read")
        W.append("     from the music where possible; feel always needs you. */")
        W.append("  key: %s," % js_str(fact_key or "EDIT ME e.g. F minor"))
        W.append("  tempo: %s," % js_str(fact_tempo or "EDIT ME e.g. 100 to 160"))
        W.append('  feel: "EDIT ME e.g. Medium swing",')
        W.append("  form: %s," % js_str((fact_form + ", EDIT ME shape") if fact_form else "EDIT ME e.g. 16 bars, riff blues"))
        W.append('  shed: "EDIT ME: what to work on this week, one or two sentences.",')
        if playalong_file:
            W.append('  playalongCaption: "EDIT ME: name the recording students play along with.",')
        W.append("  /* One practice paragraph per tab (and per artist melody chip). */")
        W.append("  guidance: {")
        for k in gkeys:
            W.append("    %s: \"\"," % js_str(k))
        if gkeys:
            W[-1] = W[-1].rstrip(",")
        W.append("  },")
        W.append("  /* Optional per-level bass text. The app ships stock explanations;")
        W.append("     add a line like \"bass-1\": \"...\" to replace one. */")
        W.append("  bass: {},")
        W.append("  /* Why each artist matters, one short paragraph per recording. */")
        W.append("  sigs: {")
        for rel, lab in listening_entries:
            W.append("    %s: \"EDIT ME: why %s matters.\"," % (js_str(rel), lab))
        if listening_entries:
            W[-1] = W[-1].rstrip(",")
        W.append("  }")
        W.append("};")
        with open(words_path, "w", encoding="utf-8") as f:
            f.write("\n".join(W) + "\n")
        words_created = True
    else:
        # The words survived a replace; warn about keys that no longer match
        # (audio names can change when the naming rules improve).
        try:
            with open(words_path, encoding="utf-8") as f:
                wtext = f.read()
            wkeys = set(re.findall(r'"(audio/[^"]+)"\s*:', wtext))
            new_rels = {rel for rel, _ in listening_entries}
            orphans = sorted(wkeys - new_rels)
            if orphans:
                warnings.append("js/words/%s.js has sig paragraphs keyed to old audio "
                                "names that no longer exist: %s. Open the words file "
                                "and update those keys to the new audio/ names, or the "
                                "paragraphs will not show." % (slug, ", ".join(orphans)))
        except Exception:
            pass

    # ---- make sure index.html loads the words file ----
    index_path = os.path.join(ROOT, "index.html")
    with open(index_path, encoding="utf-8") as f:
        index_src = f.read()
    tag_needle = 'js/words/%s.js' % slug
    if tag_needle not in index_src:
        vm = re.search(r"\?v=(\d+)", index_src)
        v = vm.group(1) if vm else "1"
        data_tag = re.search(r'([ \t]*)<script src="js/data\.js\?v=\d+"></script>\n', index_src)
        if data_tag:
            insert = '%s<script src="js/words/%s.js?v=%s"></script>\n' % (data_tag.group(1), slug, v)
            index_src = index_src[:data_tag.end()] + insert + index_src[data_tag.end():]
            with open(index_path, "w", encoding="utf-8") as f:
                f.write(index_src)
        else:
            warnings.append("Could not add the words file to index.html automatically. "
                            "Add this line after the data.js script tag: "
                            '<script src="js/words/%s.js?v=%s"></script>' % (slug, v))

    # ---- bump cache versions ----
    scores_path = os.path.join(ROOT, "js", "scores.js")
    with open(scores_path, encoding="utf-8") as f:
        scores_src = f.read()
    m = re.search(r'var SCORE_V = "(\d+)"', scores_src)
    if m:
        with open(scores_path, "w", encoding="utf-8") as f:
            f.write(scores_src.replace(m.group(0), 'var SCORE_V = "%d"' % (int(m.group(1)) + 1)))
    with open(index_path, encoding="utf-8") as f:
        index_src = f.read()
    m = re.search(r"\?v=(\d+)", index_src)
    if m:
        old = int(m.group(1))
        with open(index_path, "w", encoding="utf-8") as f:
            f.write(index_src.replace("?v=%d" % old, "?v=%d" % (old + 1)))

    # Marker so Add Tune.bat can open the right words file afterwards.
    with open(os.path.join(TOOLS, ".last-tune"), "w", encoding="utf-8") as f:
        f.write(slug)

    print("\nAdded tune %s (id %s)\n" % (js_str(title), slug))
    for line in made:
        print("  " + line)
    if det_key or det_form:
        print("\nThe kit read these from the music (correct them in js/words/%s.js" % slug)
        print("if they look wrong): key %s, form %s%s"
              % (det_key or "unknown", det_form or "unknown",
                 (", tempo %s" % det_tempo) if det_tempo else ""))
    if warnings:
        print("\nWORTH CHECKING:")
        for w in warnings:
            print("  - " + w)
    print("\nNext steps:")
    if words_created:
        print("  1. WORDS: open js/words/%s.js and fill in every EDIT ME. Or start a" % slug)
        print('     Claude session in the combo folder and say: "add-tune words for %s"' % title)
        print("     and it will draft them in your voice for you to approve.")
    else:
        print("  1. WORDS: js/words/%s.js already exists and was left untouched." % slug)
        print("     Check any new recordings or tabs still have their words.")
    print("  2. CHECK: double-click index.html and click through every tab of the tune.")
    print("     Labels came from file names; rename any odd ones in js/data.js.")
    print("  3. LESSONS: the deep-dive lessons are shared between tunes. Ask Claude to")
    print("     add an 'On this tune' note for the new tune in js/lessons.js.")
    print("  4. PUBLISH: double-click tools\\Finish Tune.bat. It uploads the new audio")
    print("     to the class server, checks everything, and publishes the site.")


if __name__ == "__main__":
    main()
