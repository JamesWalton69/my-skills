"""Cross-platform Blender 4.4+ / 5.x executable auto-finder."""
import glob, os, shutil, sys

def find_blender():
    env_p = os.environ.get("BLENDER_EXE") or os.environ.get("BLENDER")
    if env_p and os.path.isfile(env_p):
        return env_p
    on_path = shutil.which("blender")
    if on_path:
        return on_path
    patterns = [
        r"C:\Program Files\Blender Foundation\Blender *\blender.exe",
        r"/Applications/Blender.app/Contents/MacOS/Blender",
        r"/usr/local/bin/blender",
        r"/usr/bin/blender",
        r"/snap/bin/blender",
    ]
    hits = []
    for pat in patterns:
        hits.extend(glob.glob(pat))
    hits = [h for h in hits if os.path.isfile(h)]
    if hits:
        return sorted(hits, reverse=True)[0]
    return None

if __name__ == "__main__":
    b = find_blender()
    if not b:
        sys.exit("Blender not found on PATH or standard install locations.")
    print(b)
