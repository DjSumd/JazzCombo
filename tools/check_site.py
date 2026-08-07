"""Preflight checks for the Combo 2 Practice Companion.

Catches the mistakes that would otherwise be discovered by students:
a typo that blanks the whole site, a score file that never got made,
a recording the app references that is not on disk or not yet uploaded
to the class audio server, and leftover EDIT ME placeholders.

Usage:  python tools/check_site.py          (report and exit code)
        Also imported by publish.py, which refuses to publish on errors.
"""
import json, os, re, subprocess, sys, tempfile

TOOLS = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(TOOLS)
AUDIO_EXTS = {".mp3", ".m4a", ".ogg", ".wav"}
TRANS = ["concert", "bb", "eb", "bass"]


def find_node():
    cands = [os.path.join(os.environ.get("ProgramFiles", r"C:\Program Files"), "nodejs", "node.exe"),
             r"C:\Program Files\nodejs\node.exe"]
    for c in cands:
        if os.path.exists(c):
            return c
    import shutil
    return shutil.which("node")


def js_files():
    out = []
    jsdir = os.path.join(ROOT, "js")
    for n in sorted(os.listdir(jsdir)):
        if n.endswith(".js"):
            out.append(os.path.join(jsdir, n))
    wdir = os.path.join(jsdir, "words")
    if os.path.isdir(wdir):
        for n in sorted(os.listdir(wdir)):
            if n.endswith(".js"):
                out.append(os.path.join(wdir, n))
    return out


def run_checks():
    """Returns (errors, warnings): plain-English lists."""
    errors, warnings = [], []
    node = find_node()

    # 1. Syntax: one bad quote in a content file blanks the whole app.
    # Without node NONE of the meaningful checks can run, so that blocks
    # publishing rather than silently passing an unchecked site.
    if node is None:
        errors.append("Node.js was not found on this machine, so the site could not "
                      "be checked at all. Install Node.js (nodejs.org) and try again.")
    else:
        for p in js_files():
            r = subprocess.run([node, "--check", p], capture_output=True, text=True)
            if r.returncode != 0:
                line = ""
                m = re.search(r":(\d+)", (r.stderr or "").splitlines()[0] if r.stderr else "")
                if m:
                    line = " (around line %s)" % m.group(1)
                errors.append("%s has a typo that breaks it%s. Open it and look for a "
                              "missing quote or comma." % (os.path.relpath(p, ROOT), line))

    # 2. Load the data the way the app does and cross-check every reference.
    tunes = []
    if node is not None and not errors:
        harness = ['var window = {};']
        for name in ["data.js"]:
            with open(os.path.join(ROOT, "js", name), encoding="utf-8") as f:
                harness.append(f.read())
        wdir = os.path.join(ROOT, "js", "words")
        if os.path.isdir(wdir):
            for n in sorted(os.listdir(wdir)):
                if n.endswith(".js"):
                    with open(os.path.join(wdir, n), encoding="utf-8") as f:
                        harness.append(f.read())
        harness.append('console.log(JSON.stringify({tunes: window.TUNES || [],'
                       ' words: window.WORDS || {}}));')
        tf = tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8")
        tf.write("\n".join(harness))
        tf.close()
        try:
            r = subprocess.run([node, tf.name], capture_output=True, text=True)
            if r.returncode != 0:
                errors.append("The content files could not be loaded together: "
                              + (r.stderr or "").strip().splitlines()[-1][:160])
            else:
                loaded = json.loads(r.stdout)
                tunes = loaded["tunes"]
                words = loaded["words"]
                for t in tunes:
                    w = words.get(t["id"])
                    if w is None:
                        warnings.append('Tune "%s" has no words file (js/words/%s.js); '
                                        "its guidance and sigs will be empty."
                                        % (t.get("title", t["id"]), t["id"]))
                        continue
                    # Words keyed to things that no longer exist would just
                    # silently not show; say so instead.
                    files = {li["file"] for li in t.get("listening") or []}
                    for k in sorted(set(w.get("sigs") or {}) - files):
                        warnings.append('js/words/%s.js has a sig for "%s" but the tune '
                                        "has no such recording (the audio name may have "
                                        "changed); that paragraph will not show."
                                        % (t["id"], k))
                    s = t.get("scores") or {}
                    gnames = {"melody", "solos", "piano", "listen"}
                    gnames |= {st["type"] for st in s.get("study") or []}
                    gnames |= {m.get("guidance") for m in s.get("melody") or [] if m.get("guidance")}
                    for k in sorted(set(w.get("guidance") or {}) - gnames):
                        warnings.append('js/words/%s.js has a guidance paragraph "%s" '
                                        "that nothing in the tune refers to; it will "
                                        "not show." % (t["id"], k))
        finally:
            os.unlink(tf.name)

    # 3. Every score chip must have its file(s).
    def score_exists(tid, sid):
        return os.path.exists(os.path.join(ROOT, "js", "scores", tid, sid + ".js"))

    for t in tunes:
        s = t.get("scores") or {}
        for kind in ("melody", "solos"):
            for e in s.get(kind) or []:
                missing = [tr for tr in TRANS if not score_exists(t["id"], e["id"] + "-" + tr)]
                if missing:
                    errors.append('Tune "%s": score %s is missing the %s file(s).'
                                  % (t["id"], e["id"], ", ".join(missing)))
        for e in s.get("study") or []:
            missing = [tr for tr in TRANS if not score_exists(t["id"], "study-" + e["type"] + "-" + tr)]
            if missing:
                errors.append('Tune "%s": study sheet %s is missing the %s file(s).'
                              % (t["id"], e["type"], ", ".join(missing)))
        for e in (s.get("piano") or []) + (s.get("bass") or []):
            if not score_exists(t["id"], e["id"]):
                errors.append('Tune "%s": score %s.js is missing.' % (t["id"], e["id"]))
        for inst, sid in (s.get("samples") or {}).items():
            if not score_exists(t["id"], sid):
                errors.append('Tune "%s": the %s sample solo (%s.js) is missing.'
                              % (t["id"], inst, sid))

    # 4. Audio: referenced files must exist locally and be on the class server.
    try:
        with open(os.path.join(TOOLS, ".uploaded.json"), encoding="utf-8") as f:
            uploaded = json.load(f)
    except Exception:
        uploaded = {}
    refs = []
    for t in tunes:
        if t.get("playalong"):
            refs.append((t["id"], t["playalong"]["file"]))
        for b in t.get("backing") or []:
            refs.append((t["id"], b["file"]))
        for li in t.get("listening") or []:
            refs.append((t["id"], li["file"]))
    for tid, rel in refs:
        name = rel.split("/")[-1]
        p = os.path.join(ROOT, rel.replace("/", os.sep))
        if not os.path.exists(p):
            errors.append('Tune "%s" points at %s, which does not exist in the audio folder.'
                          % (tid, rel))
        elif name not in uploaded:
            errors.append('%s has not been uploaded to the class audio server. '
                          "Double-click tools\\Upload Audio.bat first." % name)
        elif uploaded[name].get("size") != os.path.getsize(p):
            errors.append('%s changed since it was uploaded. '
                          "Double-click tools\\Upload Audio.bat again." % name)

    # 5. Leftover placeholders.
    with open(os.path.join(ROOT, "js", "data.js"), encoding="utf-8") as f:
        if "EDIT ME" in f.read():
            errors.append("js/data.js still contains EDIT ME text, which students would see. "
                          "Fill it in (or fix the field in the tune's words file).")
    wdir = os.path.join(ROOT, "js", "words")
    if os.path.isdir(wdir):
        for n in sorted(os.listdir(wdir)):
            if not n.endswith(".js"):
                continue
            with open(os.path.join(wdir, n), encoding="utf-8") as f:
                c = f.read().count("EDIT ME")
            if c:
                warnings.append("js/words/%s still has %d EDIT ME field%s. The app hides "
                                "them from students, but the words are not finished."
                                % (n, c, "" if c == 1 else "s"))
    return errors, warnings


def main():
    errors, warnings = run_checks()
    if errors:
        print("PROBLEMS that must be fixed before publishing:")
        for e in errors:
            print("  [!!] " + e)
    if warnings:
        print("Worth knowing (publishing still allowed):")
        for w in warnings:
            print("  [..] " + w)
    if not errors and not warnings:
        print("All checks passed. Safe to publish.")
    elif not errors:
        print("No blocking problems. Safe to publish.")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
