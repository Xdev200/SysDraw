#!/usr/bin/env python3
"""Print {name: [folio, top_pt]} for every named destination in a PDF (Chrome emits one per linked id)."""
import json, sys
from pypdf import PdfReader
r = PdfReader(sys.argv[1])
out = {}
for name, d in r.named_destinations.items():
    try:
        folio = r.get_page_number(d.page) + 1 if hasattr(d, 'page') else r.get_page_number(d['/Page']) + 1
    except Exception:
        continue
    top = float(d.get('/Top') or 0)
    out[str(name).lstrip('/')] = [folio, top]
json.dump(out, sys.stdout)
