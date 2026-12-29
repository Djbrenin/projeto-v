"""Ícone do Projeto V: o emblema V dentro do anel do guia. Grava ferramentas/icones/icon-{180,192,512}.png.

    python3 ferramentas/icon.py [pasta]"""
import io,sys
from pathlib import Path
from caminhos import ICONES
from playwright.sync_api import sync_playwright
from PIL import Image
H='''<body style="margin:0"><svg width="512" height="512" viewBox="0 0 512 512" fill="none"><defs><radialGradient id="b" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#14505f"/><stop offset=".55" stop-color="#081820"/><stop offset="1" stop-color="#04090b"/></radialGradient><linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4fdff"/><stop offset=".5" stop-color="#5fe6f9"/><stop offset="1" stop-color="#1fb6d0"/></linearGradient><filter id="g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="16"/></filter></defs>
<rect width="512" height="512" fill="url(#b)"/><g stroke="#45dcf2" stroke-linecap="round"><circle cx="256" cy="256" r="196" stroke-width="13" stroke-dasharray="330 80 120 85.700"/><circle cx="256" cy="256" r="166" stroke-width="5" stroke-opacity=".5"/></g>
<g id="m"><path d="M126 150h62l54 128-29 66z"/><path d="M386 150h-56l-44 106 27 66z"/></g></svg><script>const m=document.getElementById('m');const c=m.cloneNode(true);c.setAttribute('fill','#22d3ee');c.setAttribute('filter','url(#g)');c.setAttribute('opacity','.75');m.before(c);m.setAttribute('fill','url(#v)');m.setAttribute('transform','translate(0 12)');c.setAttribute('transform','translate(0 12)')</script>'''
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':512,'height':512},device_scale_factor=2); pg.set_content(H); im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB'); b.close()
for s in(180,192,512): im.resize((s,s),Image.LANCZOS).save((Path(sys.argv[1]) if len(sys.argv)>1 else ICONES)/f'icon-{s}.png')
