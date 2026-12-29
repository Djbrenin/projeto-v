"""Molduras holográficas em SVG, embutidas no CSS (desenho próprio, no estilo das referências do usuário)."""
import urllib.parse
def uri(s): return "url(\"data:image/svg+xml,"+urllib.parse.quote(s.replace('\n',''),safe="~()*!.'/:=, ;")+"\")"
S='xmlns="http://www.w3.org/2000/svg"'
def neon(d,w,c='#35e3fb'): return f'<path d="{d}" fill="none" stroke="{c}" stroke-opacity=".16" stroke-width="{w+6}"/><path d="{d}" fill="none" stroke="{c}" stroke-opacity=".32" stroke-width="{w+2.4}"/><path d="{d}" fill="none" stroke="{c}" stroke-width="{w}"/>'
# painel: 96 px, fatia 34
painel=f'''<svg {S} viewBox="0 0 96 96" width="96" height="96"><path d="M14 2H94V80L80 94H2V14Z" fill="#071219" fill-opacity=".93" stroke="#3b5c69" stroke-width="1.2"/><path d="M16.500 7H89V78L78 89H7V16.500Z" fill="none" stroke="#1b3540" stroke-width="1"/>{neon('M2 33V14L14 2H33',2)}{neon('M94 66V80L80 94H66',2)}<path d="M78 2H94V18" fill="none" stroke="#8fb4bf" stroke-width="2"/><path d="M2 78V94H18" fill="none" stroke="#8fb4bf" stroke-width="2"/><path d="M84 11.500h1.800M80 11.500h1.800M76 11.500h1.800" stroke="#35e3fb" stroke-width="2.400"/></svg>'''
def peq(fill,op,line,acc): return f'<svg {S} viewBox="0 0 42 42" width="42" height="42"><path d="M8 1H41V34L34 41H1V8Z" fill="{fill}" fill-opacity="{op}" stroke="{line}"/><path d="M1 14V8L8 1H14M41 28V34L34 41H28" fill="none" stroke="{acc}" stroke-width="2"/></svg>'
bg='#04090b'
dir_=f'''<svg {S} viewBox="0 0 46 270" width="46" height="270"><path d="M36 0H46V270H36Z" fill="{bg}"/>{neon('M42 2L8 24V232L42 266',1.1,'#2fc4dd')}{neon('M42 34L24 23V58L42 46',1.1,'#2fc4dd')}{neon('M42 64L24 76V220L42 240',1.1,'#2fc4dd')}{neon('M42.500 34V46',4)}{neon('M42.500 65V240',4)}{neon('M42.500 12V22',4)}<path d="M42 12L34 17L42 22" fill="none" stroke="#2fc4dd"/></svg>'''
esq=f'''<svg {S} viewBox="0 0 46 170" width="46" height="170"><path d="M0 0H10V170H0Z" fill="{bg}"/>{neon('M4 2L40 27V141L4 167',1.1,'#2fc4dd')}{neon('M4 24L23 38V130L4 144',1.1,'#2fc4dd')}{neon('M3.500 24V144',4)}</svg>'''
V={'mj':painel,'mp':peq('#0b1c24',.92,'#31505c','#5d8b99'),'ms':peq('#45dcf2',1,'#b9f6ff','#e6fdff'),'abd':dir_,'abe':esq}
css=':root{'+''.join(f'--{k}:{uri(v)};' for k,v in V.items())+'}\n'
