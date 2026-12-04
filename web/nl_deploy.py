import json,sys,hashlib,urllib.request,os
S=json.load(open('secrets.json'));T=S['NETLIFY_TOKEN'];SITE=S['SITE_ID']
def api(method,path,body=None,ct='application/json'):
    data=None if body is None else (body if isinstance(body,bytes) else json.dumps(body).encode())
    r=urllib.request.Request('https://api.netlify.com/api/v1/'+path,data=data,method=method,headers={'Authorization':'Bearer '+T,'Content-Type':ct})
    with urllib.request.urlopen(r,timeout=120) as x: 
        t=x.read(); return json.loads(t) if t else {}
def deploy(changed, draft=True, title='draft', functions_config=None):
    """changed: {path: bytes}. Reuses all other files and functions of the published deploy."""
    site=api('GET',f'sites/{SITE}'); pd=site['published_deploy']['id']
    files={f['path']:f['sha'] for f in api('GET',f'deploys/{pd}/files?per_page=1000')}
    for p,b in changed.items(): files[p]=hashlib.sha1(b).hexdigest()
    fns={f['n']:f['d'] for f in api('GET',f'deploys/{pd}/functions')['functions']}
    body={'files':files,'functions':fns,'draft':draft,'title':title}
    if functions_config: body['functions_config']=functions_config
    d=api('POST',f'sites/{SITE}/deploys',body)
    print('deploy',d['id'],'required',d.get('required'),'required_functions',d.get('required_functions'))
    if d.get('required_functions'): raise SystemExit('faltan funciones: no se puede reutilizar')
    shas={hashlib.sha1(b).hexdigest():p for p,b in changed.items()}
    for sha in d.get('required',[]):
        p=shas[sha]; api('PUT',f'deploys/{d["id"]}/files{p}',changed[p],'application/octet-stream'); print('subido',p)
    return d
if __name__=='__main__':
    d=deploy({},draft=True,title='prueba borrador')
    print(d['deploy_ssl_url'])
