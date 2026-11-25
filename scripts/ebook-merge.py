#!/usr/bin/env python3
"""Merge cover + interior + back, add bookmarks and metadata."""
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject, NameObject, NumberObject, NullObject, TextStringObject
import json, sys

cover_path, interior_path, back_path, dest, outline_path, meta_path = sys.argv[1:7]
cover = PdfReader(cover_path)
interior = PdfReader(interior_path)
back = PdfReader(back_path)
outline = json.load(open(outline_path))
meta = json.load(open(meta_path))

w = PdfWriter()
w.add_page(cover.pages[0])
for p in interior.pages:
    w.add_page(p)
w.add_page(back.pages[0])

# Chromium writes internal links as /Dest <name> pointing into the interior's name tree, which
# add_page does not carry over. Re-point every link at an explicit [page /XYZ left top null]
# destination in the merged file (interior page i is merged page i+1, after the cover), and keep
# the names too so other viewers can resolve them.
names = {}
for name, d in interior.named_destinations.items():
    try:
        idx = interior.get_page_number(d.page)
    except Exception:
        continue
    names[str(name).lstrip("/")] = (idx + 1, float(d.get("/Left") or 0), float(d.get("/Top") or 0))
fixed = dangling = 0
for page in w.pages:
    for ref in page.get("/Annots") or []:
        a = ref.get_object()
        if a.get("/Subtype") != "/Link" or "/Dest" not in a:
            continue
        target = a["/Dest"]
        if isinstance(target, ArrayObject):
            continue
        key = str(target).lstrip("/")
        if key not in names:
            dangling += 1
            continue
        idx, left, top = names[key]
        a[NameObject("/Dest")] = ArrayObject([w.pages[idx].indirect_reference, NameObject("/XYZ"),
                                              NumberObject(int(left)), NumberObject(int(top)), NullObject()])
        fixed += 1
for key, (idx, left, top) in sorted(names.items()):
    w.add_named_destination(key, idx)
print("links re-pointed=%d dangling=%d named=%d" % (fixed, dangling, len(names)))

def add_items(items, parent=None):
    for it in items:
        idx = int(it["page"])
        if idx < 0:
            idx = 0
        if idx >= len(w.pages):
            idx = len(w.pages) - 1
        node = w.add_outline_item(it["title"], idx, parent=parent)
        kids = it.get("children") or []
        if kids:
            add_items(kids, node)

add_items(outline)
w.add_metadata({
    "/Title": "SysDraw: The System Design Learning Guide",
    "/Author": "xdev200",
    "/Subject": "System design learning guide: backend, frontend, practice problems, and Hinglish stories",
    "/Creator": "SysDraw ebook build",
    "/Producer": "SysDraw / xdev200",
    "/Keywords": "system design, SysDraw, xdev200, edition %s, build %s" % (meta.get("date", ""), meta.get("sha", "")),
})
with open(dest, "wb") as f:
    w.write(f)
print("merged pages=%d" % len(w.pages))
