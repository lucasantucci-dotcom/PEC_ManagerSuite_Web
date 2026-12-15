(() => {
  'use strict';
  if (location.origin !== 'https://www.pecmanagersuite.it' ||
      document.getElementById('pec-statistiche')) return;
  const key = 'pec-statistiche-v2';
  function scelta() {
    try {
      const s = JSON.parse(localStorage.getItem(key));
      if (s && s.fino > Date.now()) return s.valore;
    } catch {}
    return null;
  }
  const pannello = document.createElement('section');
  pannello.id = 'pec-statistiche';
  pannello.setAttribute('aria-label','Preferenze statistiche');
  pannello.innerHTML = `<button type="button" hidden>Preferenze statistiche</button>
    <div><strong>Statistiche facoltative</strong>
    <p>Con il tuo consenso usiamo Umami Cloud per misurare visite, provenienze e clic sui collegamenti. Puoi usare il sito anche se rifiuti e cambiare scelta in qualsiasi momento. <a href="/privacy.html">Informativa sulla privacy</a></p>
    <button type="button">Rifiuta</button> <button type="button">Accetta</button></div>`;
  document.body.append(pannello);
  const [apri, no, si] = pannello.querySelectorAll('button');
  const box = pannello.querySelector('div');
  function mostra(aperto) {
    box.hidden = !aperto;
    apri.hidden = aperto;
  }
  apri.onclick = () => { mostra(true); no.focus(); };
  let revocato = false;
  function salva(valore) {
    revocato = !valore;
    try {
      localStorage.setItem(key, JSON.stringify({valore, fino:Date.now()+180*86400000}));
    } catch {
      try { localStorage.removeItem(key); } catch {}
      mostra(true);
      return;
    }
    mostra(false);
    apri.focus();
    if (valore === true) carica();
  }
  let attivo = false;
  const pagine = ['/', '/index.html', '/manuale.html', '/guida.html', '/screenshot.html'];
  const eventi = new Map([
    ['guida.html', 'apri-guida'],
    ['manuale.html', 'apri-manuale'],
    ['screenshot.html', 'apri-schermate'],
    ['PEC_ManagerSuite_Manuale_Utente_1.0.pdf', 'manuale-pdf'],
    ['PEC_ManagerSuite_Lucky17_Sito_Giulia.mp4', 'video-presentazione'],
    ['PEC_ManagerSuite_WhatsApp_Giulia.mp4', 'video-breve']
  ]);
  // Un solo parametro UTM e tre valori pubblici. Mai inoltrare testo libero.
  function provenienza() {
    const valori = new URLSearchParams(location.search).getAll('utm_source');
    const fonti = ['tiktok', 'whatsapp', 'google'];
    if (valori.length) {
      const origine = valori[0].toLowerCase();
      return valori.length === 1 && fonti.includes(origine) ? origine : '';
    }
    if (!document.referrer) return '';
    try {
      const { protocol, hostname } = new URL(document.referrer);
      if (protocol !== 'https:') return '';
      for (const dominio of ['tiktok.com','whatsapp.com','wa.me','google.it','google.com']) {
        if (hostname === dominio || hostname.endsWith('.' + dominio))
          return dominio === 'wa.me' ? 'whatsapp' : dominio.split('.')[0];
      }
    } catch {}
    return '';
  }
  function consentito() {
    return !revocato && scelta() === true && navigator.globalPrivacyControl !== true &&
      pagine.includes(location.pathname);
  }
  function filtra(payload) {
    const fonte = provenienza();
    const dato = {
      website: '3cbe0533-ca6d-44cf-9336-04e1e101cb63',
      hostname: 'www.pecmanagersuite.it',
      url: location.pathname + (fonte ? '?utm_source=' + fonte : ''),
      referrer: ''
    };
    if (payload.name) {
      if (![...eventi.values(), 'richiesta-beta', 'apri-store'].includes(payload.name)) return null;
      dato.name = payload.name;
    }
    return dato;
  }
  function invia(nome) {
    if (!consentito() || !window.umami?.track) return;
    window.umami.track(() => filtra({name:nome}));
  }
  function clic(event) {
    const link = event.target.closest('a[href]');
    if (!link || !consentito()) return;
    let nome = eventi.get(link.getAttribute('href'));
    if (link.id === 'richiesta-beta' && link.protocol === 'mailto:') nome = 'richiesta-beta';
    if (link.origin === 'https://apps.apple.com' && /\/id[0-9]+\/?$/.test(link.pathname)) nome = 'apri-store';
    if (nome) invia(nome);
  }
  function carica() {
    if (attivo || !consentito()) return;
    const script = document.createElement('script');
    script.src = 'https://cloud.umami.is/script.js';
    script.defer = true;
    script.dataset.autoTrack = 'false';
    script.dataset.fetchCredentials = 'omit';
    script.dataset.beforeSend = 'pecFiltraStatistiche';
    window.pecFiltraStatistiche = (tipo, payload) =>
      tipo === 'event' && payload && consentito() ? filtra(payload) : null;
    script.onload = () => {
      invia();
      document.addEventListener('click', clic);
    };
    script.dataset.websiteId = '3cbe0533-ca6d-44cf-9336-04e1e101cb63';
    script.dataset.domains = 'www.pecmanagersuite.it';
    script.dataset.excludeSearch = 'true';
    script.dataset.excludeHash = 'true';
    script.referrerPolicy = 'no-referrer';
    attivo = true;
    document.head.append(script);
  }
  no.onclick = () => salva(false);
  si.onclick = () => salva(true);
  mostra(scelta() === null);
  carica();
  addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return;
    revocato = scelta() !== true;
    mostra(scelta() === null);
  });
  addEventListener('pageshow', e => {
    if (e.persisted) mostra(scelta() === null);
  });
})();
