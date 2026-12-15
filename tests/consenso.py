"""Eseguire dalla radice con Python, Playwright e Chromium. Tutta la rete è simulata."""
import shutil
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

base = 'https://www.pecmanagersuite.it/'
calls, errors = [], []
def intercept(route):
    url = route.request.url
    if url == 'https://cloud.umami.is/script.js':
        calls.append(url)
        return route.fulfill(content_type='application/javascript',body="""
          window.events = [];
          window.umami = {track: f => events.push(f({url:location.href,referrer:'sensitive'}))};
        """)
    path = Path(urlsplit(url).path.lstrip('/') or 'index.html')
    if not url.startswith(base) or not path.is_file() or '..' in path.parts:
        errors.append(url)
        return route.abort()
    return route.fulfill(path=path)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    p = browser.new_page(viewport={'width':390,'height':844})
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.route('**/*', intercept)
    def visit(path='', expected=False):
        calls.clear()
        p.goto(base+path)
        if path=='manuale.html':
            p.wait_for_selector('#pages canvas',timeout=12000)
        assert len(calls)==int(expected), (path,calls)
        assert p.locator('#pec-statistiche').count()==1
        if expected:
            assert p.evaluate('events')==[dict(website='3cbe0533-ca6d-44cf-9336-04e1e101cb63',hostname='www.pecmanagersuite.it',url='/'+urlsplit(path).path,referrer='')]
    def click(label):
        p.get_by_role('button',name=label,exact=True).click()
    pages=['','index.html','guida.html','manuale.html','screenshot.html','privacy.html']
    for path in pages: visit(path)
    click('Rifiuta')
    visit()
    click('Preferenze statistiche')
    click('Accetta')
    p.wait_for_function('window.events?.length===1')
    assert p.locator('script[data-auto-track=false]').get_attribute('data-website-id')=='3cbe0533-ca6d-44cf-9336-04e1e101cb63'
    for path in pages: visit(path,path!='privacy.html')
    visit('?q=segreto',True)
    visit('#segreto',True)
    visit('', True)
    p.fill('#beta-password','test-sintetico')
    p.click('#beta-password')
    p.evaluate("""() => {
      document.addEventListener('click', e=>e.preventDefault(), true);
      for(const a of document.querySelectorAll('a[href]')) a.click();
    }""")
    events=p.evaluate('events.slice(1)')
    names={x['name'] for x in events}
    assert names=={'apri-guida','apri-schermate','apri-manuale','manuale-pdf','video-presentazione','video-breve','richiesta-beta'},names
    assert all(x['url']=='/' and not x['referrer'] for x in events)
    click('Preferenze statistiche')
    click('Rifiuta')
    visit()
    p.evaluate("localStorage.setItem('pec-statistiche-v2', JSON.stringify({valore:true,fino:1}))")
    visit()
    assert p.get_by_role('button',name='Accetta').is_visible()
    p.add_init_script("Object.defineProperty(navigator,'globalPrivacyControl',{value:true})")
    visit()
    click('Accetta')
    visit()
    assert not errors,errors
    p.set_viewport_size({'width':1440,'height':900})
    for path in pages: visit(path)
    browser.close()
    print('OK: pagine, PDF, consenso, rifiuto, revoca, scadenza, GPC, URL, 7 eventi')
