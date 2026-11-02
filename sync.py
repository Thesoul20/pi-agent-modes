"""Sync this working copy into the pi extension install location.

Usage:  python sync.py
Then:   /reload  (or restart pi)
"""
import os, shutil

REPO = os.path.dirname(os.path.abspath(__file__))
DEST = r"C:\Users\admin\.pi\agent\npm\node_modules\pi-agent-modes"

def main():
    for root, dirs, files in os.walk(REPO):
        dirs[:] = [d for d in dirs if d not in (".git", "node_modules", "test")]
        for f in files:
            if f.startswith("."):
                continue
            src = os.path.join(root, f)
            dst = os.path.join(DEST, os.path.relpath(src, REPO))
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if not (os.path.exists(dst) and open(src, "rb").read() == open(dst, "rb").read()):
                shutil.copy2(src, dst)
                print("synced:", os.path.relpath(dst, DEST))
    print("done -> run /reload in pi")

if __name__ == "__main__":
    main()
