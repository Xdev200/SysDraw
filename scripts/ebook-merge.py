#!/usr/bin/env python3
"""Merge cover + interior + back, add bookmarks and metadata."""
from pypdf import PdfReader, PdfWriter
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
