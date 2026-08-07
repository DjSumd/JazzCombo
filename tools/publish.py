"""Publish the site: preflight checks, cache-bust, commit, push, verify.

Refuses to publish while the preflight finds real problems, so a typo can
never blank the live site for the whole class. After pushing it watches the
live site until the new version is actually being served, so "Done" means
done, not hopefully.

Usage:  python tools/publish.py
"""
import os, re, subprocess, sys, time, urllib.request, ssl

TOOLS = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(TOOLS)
LIVE = "https://djsumd.github.io/JazzCombo/"
sys.path.insert(0, TOOLS)
from check_site import run_checks  # noqa: E402


def git(*args):
    return subprocess.run(["git"] + list(args), cwd=ROOT, capture_output=True, text=True)


def main():
    if git("remote", "get-url", "origin").returncode != 0:
        print("Publishing is not connected yet. Do the one-time setup in PUBLISHING.md.")
        return 1

    print("Checking the site before publishing...")
    errors, warnings = run_checks()
    for w in warnings:
        print("  [..] " + w)
    if errors:
        print("\nNOT PUBLISHED. Fix these first:")
        for e in errors:
            print("  [!!] " + e)
        print("\nNothing went online; the live site is unchanged.")
        return 1
    print("  Checks passed.")

    # Anything to do? Uncommitted edits, or a commit stranded by an earlier
    # failed push (in which case skip straight to pushing it).
    status = git("status", "--porcelain").stdout.strip()
    ahead = git("rev-list", "--count", "@{u}..HEAD").stdout.strip()
    ahead = int(ahead) if ahead.isdigit() else 0
    if not status and not ahead:
        print("No changes to publish; the live site already matches this folder.")
        return 0

    new_v = None
    if status:
        # Cache-bust so students' browsers fetch the fresh files.
        index_path = os.path.join(ROOT, "index.html")
        with open(index_path, encoding="utf-8") as f:
            index_src = f.read()
        m = re.search(r"\?v=(\d+)", index_src)
        if m:
            old = int(m.group(1))
            new_v = old + 1
            with open(index_path, "w", encoding="utf-8") as f:
                f.write(index_src.replace("?v=%d" % old, "?v=%d" % new_v))
            print("  Cache version bumped to v=%d." % new_v)

        print("Publishing to the web...")
        git("add", "-A")
        c = git("commit", "-m", "Update " + time.strftime("%Y-%m-%d %H:%M"))
        if c.returncode != 0 and "nothing to commit" not in (c.stdout + c.stderr):
            print("Could not save the change locally:\n" + (c.stderr or c.stdout))
            return 1
    else:
        print("Pushing an update that was saved earlier but not yet published...")
    p = git("push")
    if p.returncode != 0:
        print("\nPUSH FAILED: the site was NOT updated. This is usually the internet")
        print("connection or GitHub sign-in. The change is saved locally; run this")
        print("again when you are online. Details:")
        print((p.stderr or p.stdout).strip()[:400])
        return 1

    print("Pushed. Waiting for the live site to update", end="", flush=True)
    ctx = ssl.create_default_context()
    needle = ("?v=%d" % new_v) if new_v else None
    for _ in range(24):
        time.sleep(8)
        print(".", end="", flush=True)
        try:
            body = urllib.request.urlopen(LIVE + "index.html", context=ctx, timeout=10).read().decode("utf-8", "replace")
            if needle is None or needle in body:
                print("\nDone. The site is live at %s" % LIVE)
                return 0
        except Exception:
            pass
    print("\nPushed successfully. The site usually updates within a couple of")
    print("minutes; give it a moment and refresh %s" % LIVE)
    return 0


if __name__ == "__main__":
    sys.exit(main())
