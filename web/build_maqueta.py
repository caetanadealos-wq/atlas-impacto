import json,sys
# Uso: python3 build_maqueta.py contenido.json salida.html
t=open('template_v4.html').read()
t=t[t.index('<title>'):]
atlas=open('/home/claude/atlas-impacto/docs/data/atlas.json').read()
topo=open('/home/claude/atlas-impacto/docs/data/es-provincias.json').read()
J=lambda s:s.replace("</","<\\/")
R=[('async function loadAtlas(){\n  for(const u of ATLAS_SRC)','async function loadAtlas(){ATLAS=window.__ATLAS__;return;\n  for(const u of ATLAS_SRC)'),
('.then(()=>fetch(ATLAS_SRC[0].replace("atlas.json","es-provincias.json"))','.then(()=>Promise.resolve({ok:true,json:()=>window.__TOPO__})'),
('const IMG=k=>`img/','const IMG=k=>`https://cuenta-pendiente.es/img/'),]
for a,b in R:
    assert a in t,a[:40];t=t.replace(a,b,1)
c=json.load(open(sys.argv[1]))['publicado']
JJ=lambda o:json.dumps(o,ensure_ascii=False).replace("</","<\\/")
rep={"__DATA__":JJ(c['data']),"__BASE__":JJ(c['base']),"__UPDATED__":JJ(c.get('updated')),"__NEWS__":JJ(c['news']),"__CREDITS__":JJ(c['credits']),"__PROB__":JJ(c['prob']),"__JOV__":JJ(c['jov']),"__TEXTOS__":JJ(c['textos'])}
for k,v in rep.items(): t=t.replace(k,v)
pre='<script>window.__ATLAS__='+J(atlas)+';window.__TOPO__='+J(topo)+';</script>\n'
k=t.index('<script>');t=t[:k]+pre+t[k:]
open(sys.argv[2],'w').write('<!doctype html><html lang="es"><head><meta charset="utf-8">'+t+'</html>')
print('ok',len(t))
