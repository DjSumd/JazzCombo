"""Upload the app's audio to the class audio server (Cloudflare R2).

Only files that are new or changed since the last successful upload are
sent (a record is kept in tools/.uploaded.json), so adding one tune costs
one tune's upload, not the whole folder. Every wrangler call is checked:
if anything fails you get a loud red-flag summary, never a false "Done".

Usage:  python tools/upload_audio.py [--all]
        --all re-uploads everything regardless of the record.
"""
import json, os, subprocess, sys, time

TOOLS = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(TOOLS)
AUDIO = os.path.join(ROOT, "audio")
MANIFEST = os.path.join(TOOLS, ".uploaded.json")
BUCKET = "combo2-audio"
AUDIO_EXTS = {".mp3", ".m4a", ".ogg", ".wav"}


def find_npx():
    import shutil as _sh
    cands = [os.path.join(os.environ.get("ProgramFiles", r"C:\Program Files"), "nodejs", "npx.cmd"),
             r"C:\Program Files\nodejs\npx.cmd"]
    for c in cands:
        if os.path.exists(c):
            return c
    return _sh.which("npx.cmd") or _sh.which("npx")


def load_manifest():
    try:
        with open(MANIFEST, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def save_manifest(m):
    with open(MANIFEST, "w", encoding="utf-8") as f:
        json.dump(m, f, indent=1, sort_keys=True)


def main():
    force = "--all" in sys.argv
    if not os.path.isdir(AUDIO):
        print("No audio folder found; nothing to upload.")
        return 0
    npx = find_npx()
    if not npx:
        print("!! PROBLEM: Node.js was not found on this machine, so nothing could")
        print("!! be uploaded. Install it from nodejs.org and run this again.")
        return 1
    manifest = load_manifest()

    files = [n for n in sorted(os.listdir(AUDIO))
             if os.path.splitext(n)[1].lower() in AUDIO_EXTS]
    todo = []
    for n in files:
        p = os.path.join(AUDIO, n)
        st = os.stat(p)
        rec = manifest.get(n)
        if force or not rec or rec.get("size") != st.st_size or rec.get("mtime") != int(st.st_mtime):
            todo.append((n, p, st))

    if not todo:
        print("All %d audio files are already on the class server. Nothing to do." % len(files))
        return 0

    print("Uploading %d of %d audio files to the class server..." % (len(todo), len(files)))
    failures = []
    for i, (n, p, st) in enumerate(todo, 1):
        mb = st.st_size / 1e6
        print("  [%d/%d] %s (%.1f MB)..." % (i, len(todo), n, mb), flush=True)
        try:
            r = subprocess.run(
                [npx, "wrangler", "r2", "object", "put", "%s/%s" % (BUCKET, n),
                 "--file=%s" % p, "--remote"],
                cwd=ROOT, capture_output=True, text=True)
        except OSError as e:
            failures.append((n, "could not start the uploader: %s" % e))
            print("      FAILED")
            continue
        if r.returncode == 0:
            manifest[n] = {"size": st.st_size, "mtime": int(st.st_mtime),
                           "uploaded": time.strftime("%Y-%m-%d %H:%M")}
            save_manifest(manifest)
        else:
            tail = (r.stderr or r.stdout or "").strip().splitlines()
            failures.append((n, tail[-1] if tail else "unknown error"))
            print("      FAILED")

    print()
    ok = len(todo) - len(failures)
    if failures:
        print("!! PROBLEM: %d uploaded, %d FAILED. Students at home will not hear" % (ok, len(failures)))
        print("!! the failed recordings. Common causes: no internet, or the")
        print("!! Cloudflare login has expired (fix: open a terminal in the combo")
        print("!! folder and run: npx wrangler login).")
        for n, why in failures:
            print("!!   %s  (%s)" % (n, why))
        return 1
    print("Done: %d file%s uploaded, %d already up to date." % (ok, "" if ok == 1 else "s", len(files) - len(todo)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
