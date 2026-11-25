#!/usr/bin/env python3
"""Print every link annotation in a PDF as JSON: source page, target page (1-based, from an
explicit or named destination; null if it does not resolve) and the words under the link rect
(from pdftotext -bbox-layout). Used by build-ebook.js to check that the TOC and page references click
through to the right page."""
import json, re, subprocess, sys
from html import unescape
from pypdf import PdfReader
from pypdf.generic import ArrayObject

path = sys.argv[1]
r = PdfReader(path)
named = {}
for name, d in r.named_destinations.items():
    try:
        named[str(name).lstrip("/")] = r.get_page_number(d.page) + 1
    except Exception:
        pass
pages_ref = {p.indirect_reference.idnum: i + 1 for i, p in enumerate(r.pages)}

# Words with boxes, per page (top-left origin, points).
bbox = subprocess.run(["pdftotext", "-bbox", path, "-"], capture_output=True, text=True, check=True).stdout
words = {}
for i, chunk in enumerate(re.split(r"<page ", bbox)[1:]):
    words[i + 1] = [(float(m[1]), float(m[2]), float(m[3]), float(m[4]), unescape(m[5]))
                   for m in re.finditer(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', chunk)]

out = []
for i, page in enumerate(r.pages):
    h = float(page.mediabox.height)
    for ref in page.get("/Annots") or []:
        a = ref.get_object()
        if a.get("/Subtype") != "/Link":
            continue
        dest = a.get("/Dest")
        if dest is None and a.get("/A") is not None and a["/A"].get("/S") == "/GoTo":
            dest = a["/A"].get("/D")
        target = None
        if isinstance(dest, ArrayObject) and len(dest):
            target = pages_ref.get(dest[0].idnum) if hasattr(dest[0], "idnum") else None
        elif dest is not None:
            target = named.get(str(dest).lstrip("/"))
        x0, y0, x1, y1 = [float(v) for v in a["/Rect"]]
        top, bottom = h - max(y0, y1), h - min(y0, y1)
        txt = [w[4] for w in words.get(i + 1, [])
               if (w[0] + w[2]) / 2 >= min(x0, x1) - 1 and (w[0] + w[2]) / 2 <= max(x0, x1) + 1
               and (w[1] + w[3]) / 2 >= top - 1 and (w[1] + w[3]) / 2 <= bottom + 1]
        uri = a.get("/A", {}).get("/URI") if a.get("/A") is not None else None
        out.append({"page": i + 1, "target": target, "text": " ".join(txt), "uri": str(uri) if uri else None})
json.dump(out, sys.stdout)
