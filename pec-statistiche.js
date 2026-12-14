(() => {
  'use strict';
  if (location.origin !== 'https://www.pecmanagersuite.it' ||
      document.getElementById('pec-statistiche')) return;
  const key = 'pec-statistiche-v1';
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
    <p>Con il tuo consenso usiamo Umami Cloud per misurare le visite. Puoi usare il sito anche se rifiuti e cambiare scelta in qualsiasi momento. <a href="/privacy.html">Informativa sulla privacy</a></p>
    <button type="button">Rifiuta</button> <button type="button">Accetta</button></div>`;
  document.body.append(pannello);
  const [apri, no, si] = pannello.querySelectorAll('button');
  const box = pannello.querySelector('div');
  function mostra(aperto) {
    box.hidden = !aperto;
    apri.hidden = aperto;
  }
  apri.onclick = () => { mostra(true); no.focus(); };
  function salva(valore) {
    try {
      localStorage.setItem(key, JSON.stringify({valore, fino:Date.now()+180*86400000}));
    } catch {}
    if (attivo && !valore) { location.reload(); return; }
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
  function consentito() {
    return scelta() === true && navigator.globalPrivacyControl !== true &&
      pagine.includes(location.pathname) && !location.search && !location.hash;
  }
  function invia(nome) {
    if (!consentito() || !window.umami?.track) return;
    window.umami.track(payload => {
      const dato = {...payload, url:location.pathname, referrer:''};
      delete dato.data;
      if (nome) dato.name = nome;
      return dato;
    });
  }
  function carica() {
    if (attivo || !consentito()) return;
    const script = document.createElement('script');
    script.src = 'https://cloud.umami.is/script.js';
    script.defer = true;
    script.dataset.autoTrack = 'false';
    script.onload = () => {
      invia();
      document.addEventListener('click', event => {
        const link = event.target.closest('a[href]');
        const nome = eventi.get(link?.getAttribute('href'));
        if (nome) invia(nome);
      });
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
    if (e.key === key || e.key === null) location.reload();
  });
  addEventListener('pageshow', e => {
    if (e.persisted && attivo && scelta() !== true) location.reload();
  });
})();
