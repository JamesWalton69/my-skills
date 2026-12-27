"""Preflight path check. Does not replace safe atomic writes or race protection."""
from pathlib import Path
import stat
import sys

def reject_link(path):
    if path.is_symlink():
        raise ValueError("Symbolic link rejected")
    try:
        info = path.lstat()
    except FileNotFoundError:
        return
    if getattr(info, "st_file_attributes", 0) & getattr(stat, "FILE_ATTRIBUTE_REPARSE_POINT", 1024):
        raise ValueError("Reparse point rejected")

def validate_destination(parent, brand, relative):
    parent = Path(parent)
    brand = Path(brand)
    relative = Path(relative)
    if not parent.is_absolute() or not brand.is_absolute():
        raise ValueError("Roots must be explicit absolute paths")
    if ".." in parent.parts or ".." in brand.parts:
        raise ValueError("Unsafe root traversal")
    for path in reversed(parent.parents):
        reject_link(path)
    reject_link(parent)
    if not parent.is_dir() or brand.parent != parent or brand == parent:
        raise ValueError("Brand must be a direct child of the authorized parent")
    reject_link(brand)
    if brand.exists() and not brand.is_dir():
        raise ValueError("Brand is not a directory")
    if relative.is_absolute() or relative.anchor or not relative.parts or ".." in relative.parts:
        raise ValueError("Unsafe relative path")
    dest = brand
    for part in relative.parts:
        dest = dest / part
        reject_link(dest)
    if not dest.resolve().is_relative_to(brand.resolve()):
        raise ValueError("Destination escapes brand")
    return dest

if __name__ == "__main__":
    validate_destination(*sys.argv[1:4])
    print("Destination preflight passed; recheck immediately before writing.")
