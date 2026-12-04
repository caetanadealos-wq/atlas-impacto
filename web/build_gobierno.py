import json,yaml,sys
sys.path.insert(0,'.')
from gobierno_compromisos import C,RECOMENDACIONES
cont=json.load(open('contenido_2026-12-03.json'))['publicado']
M={m['id']:m for p in cont['data'] for m in p['medidas']}
IND=yaml.safe_load(open('/home/claude/atlas-impacto/catalogo/indicadores.yaml'))
out=[]
for c in C:
    cat=[i['id'] for i in IND if c['id'] in (i.get('medidas') or []) and not i.get('auxiliar')]
    exp=[e['indicador'] for e in c['exposicion']]
    inds=list(dict.fromkeys(exp+cat))
    m=M.get(c.get('ficha') or '')
    out.append({"id":c['id'],"partido":c['partido'],"titulo":c['titulo'],"area":c['area'],
      "estado":"prometida","fecha_estado":"2026-11-10" if c['partido']=="PP" else "2026-11-05",
      "meta":c.get('meta'),"norma":None,"descripcion":c['descripcion'],
      "fuente":{"titulo":c['fuente'][0],"url":c['fuente'][1]},
      "coincide":c.get('coincide'),"ficha_29n":c.get('ficha'),
      "credibilidad_29n":m['credibilidad']['total'] if m else None,
      "indicadores":inds,"exposicion":c['exposicion'],"recomendaciones":c['recomendaciones']})
# coherencia de 'coincide'
ids={o['id'] for o in out}
for o in out:
    assert not o['coincide'] or o['coincide'] in ids, o['id']
G={"estado":"El Gobierno de Pedro Sánchez sigue en funciones. PP y Vox negocian la investidura de Feijóo; las Cortes se constituyen el 23 de diciembre.",
   "investidura":None,"presidente":None,"punto_partida":"2026-12",
   "programas":{"PP":{"titulo":"La reconstrucción nacional (10 de noviembre de 2026)","url":"https://www.democrata.es/uploads/s1/35/09/79/8/la-reconstruccion-nacional.pdf"},
                "Vox":{"titulo":"Programa electoral del 29-N (5 de noviembre de 2026)","url":"https://www.democrata.es/uploads/s1/35/26/90/2/programa-elecct-vox.pdf"}},
   "resultado":{"fecha":"2026-11-29","participacion":79.5,"escanos":[["PP",132],["UPN",2],["Vox",52],["PSOE",116],["Resto",48]],"nota":"Resultado provisional; el escrutinio general termina el 4 de diciembre."},
   "compromisos":out,"recomendaciones":RECOMENDACIONES}
json.dump(G,open('gobierno.json','w'),ensure_ascii=False,indent=1)
head=open('/home/claude/atlas-impacto/medidas/compromisos.yaml').read().split('- id:')[0]
head=head.replace("# Punto de partida: el programa del PP (10 de noviembre de 2026) y las condiciones de Vox,\n# a la espera del acuerdo de investidura y del programa de Gobierno.","# Punto de partida: los programas del PP (10/11/2026) y de Vox (5/11/2026). La web y el panel guardan la\n# versión editable (base.gobierno); este archivo es su copia para el atlas.")
open('/home/claude/atlas-impacto/medidas/compromisos.yaml','w').write(head+yaml.safe_dump(out,allow_unicode=True,sort_keys=False,width=200))
print(len(out), sum(1 for o in out if o['coincide']))
