"""python tests/tracker.py /percorso/tracker.js (endpoint https://local.invalid/api/send)"""
import sys, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
base = 'https://www.pecmanagersuite.it/'
tracker = Path(sys.argv[1]).read_text()
sent, scripts, errors = [], [], []
def intercept(route):
    r = route.request
    if r.url == 'https://cloud.umami.is/script.js':
        scripts.append(r.headers.get('referer'))
        return route.fulfill(content_type='application/javascript',body=tracker)
    if r.url=='https://local.invalid/api/send':
        if r.method=='POST':
            sent.append(r.post_data_json)
            if r.headers.get('referer','') not in ('',base): errors.append('referrer')
        return route.fulfill(headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'},body='{}')
    if r.url.startswith(base):
        name=r.url.split('?')[0][len(base):] or 'index.html'
        if name in ('index.html','privacy.html','pec-statistiche.js','pec-statistiche.css'):
            return route.fulfill(path=Path(name))
    errors.append(r.url)
    route.abort()

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=b.new_page()
    p.route('**/*',intercept)
    p.on('pageerror',lambda e: errors.append(str(e)))
    def load(q='',ref='https://invalid.example/private'):
        p.goto(base+q,referer=ref)
        p.wait_for_load_state('networkidle')
        assert not errors,errors
    def click(label): p.get_by_role('button',name=label,exact=True).click()
    load('?utm_source=TikTok&token=secret#invite')
    assert not scripts and not sent
    click('Accetta')
    p.wait_for_timeout(400)
    assert len(sent)==1 and scripts==[None],(sent,scripts,errors)
    assert sent[-1]['payload']['url']=='/?utm_source=tiktok'
    for q,ref,expect in [
        ('?utm_source=whatsapp&gclid=secret','google.it','whatsapp'),
        ('?utm_source=x&utm_source=google','google.com',''),
        ('?utm_source=private%40test.it','example.org',''),
        ('?utm_campaign=secret','www.google.it','google'),
        ('#private','web.whatsapp.com','whatsapp'),
        ('','www.tiktok.com','tiktok'),
        ('','google.com.example.org','')]:
        n=len(sent)
        load(q,'https://'+ref+'/private?token=secret')
        assert len(sent)==n+1
        assert sent[-1]['payload']['url']=='/'+('?utm_source='+expect if expect else '')
    p.evaluate("""() => {
      document.addEventListener('click', e=>e.preventDefault(), true);
      const a=document.createElement('a');
      document.body.append(a);
      a.href='https://apps.apple.com/it/app/prova/id12345?token=secret';
      a.click();
      a.href='https://apps.apple.com.example.org/id12345';
      a.click();
      document.querySelector('#richiesta-beta').click();
      document.querySelector('a[href="manuale.html"]').click();
    }""")
    p.wait_for_timeout(400)
    assert sorted(x['payload']['name'] for x in sent if 'name' in x['payload'])==['apri-manuale','apri-store','richiesta-beta']
    for x in sent:
        assert not x['payload']['referrer'] and not set(x['payload'])-{'website','hostname','url','referrer','name'}
        assert 'secret' not in str(x) and 'private' not in str(x)
    n=len(sent)
    click('Preferenze statistiche')
    click('Rifiuta')
    p.evaluate("document.querySelector('#richiesta-beta').click()")
    p.evaluate("window.umami.track('apri-store')")
    p.wait_for_timeout(300)
    k=len(scripts)
    load()
    assert len(sent)==n and len(scripts)==k
    print('OK',n,'POST locali intercettate, revoca immediata e dopo ricarica')
    b.close()
