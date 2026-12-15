# Qualifica locale del sito PEC ManagerSuite

Base cab015102b2a9556690cfdfa98574516308e88d3. Il consenso v2 è richiesto anche a chi aveva accettato v1 perché cambia la misurazione. Nessun caricamento sulle altre origini, nella privacy o con Global Privacy Control attivo. La revoca ferma gli eventi successivi e al successivo caricamento esclude lo script. Non ritira dati già trasmessi. La preferenza locale dura 180 giorni.

## Prove effettuate

Chromium con Playwright e rete intercettata, cinque pagine, caricamento PDF, consenso, revoca, scadenza, GPC, richieste beta e sei clic precedenti. Nessuna modifica a CSS, video o PDF. Il clic beta indica l'apertura richiesta del programma email. Nessuna conferma di invio. Nessun link allo Store presente sul sito, testato con URL sintetico apps.apple.com terminante in /id numerico. Gli eventi non contengono URL esterni, password o dati del modulo.

Accesso diretto allo script Cloud bloccato HTTP 403 nell'ambiente. Per tests/tracker.py usati index.ts, errors.ts ed error-utils.ts da https://github.com/umami-software/umami/tree/71b7be542490e6b7b342e4cf6873af592fbc1833/src/tracker con tipi TypeScript rimossi, moduli concatenati e destinazione sostituita da https://local.invalid/api/send. Intercettate 11 POST senza uscita verso Umami. Nessuna certificazione di equivalenza al CDN.

## Condizioni prima della pubblicazione

Controllare Settings → Account → Data region (EU), piano effettivo e termini del DPA art. 28. Conservare copia applicabile, verificare subresponsabili, log, backup e garanzie per trasferimenti. UE riguarda lo storage analytics, non necessariamente ogni trattamento. Aggiornare la sezione 10 con piano, durata effettiva e condizioni contrattuali prima del rilascio. Il backend open source usa IP e user agent per la sessione. Non dimostra le politiche dei log Cloud. La lista positiva riguarda le richieste statistiche, non la richiesta originale al server GitHub Pages. Mai inserire dati personali negli URL delle campagne.
https://umami.is/docs/cloud/faq
https://umami.is/dpa
https://umami.is/subprocessors
https://umami.is/privacy

## Verifica reale previa autorizzazione

Usare anteprima locale con HTTPS attendibile per www.pecmanagersuite.it isolata sul dispositivo di test oppure il sito dopo il rilascio autorizzato. Localhost è escluso. Il test reale genera statistiche. Usare solo dati sintetici. Verificare quota del piano e filtri IP. In una finestra privata senza estensioni aprire Network, conservare il log. Aprire /?utm_source=tiktok&extra=prova#prova, rifiutare e ricaricare. Nessuna richiesta al provider. In Preferenze statistiche accettare, controllare script e POST con host, ID corretto, url /?utm_source=tiktok e referrer vuoto. Controllare anche header e assenza di chiamate inattese. Ripetere con whatsapp e google, in sessioni distinte. Nella dashboard selezionare www.pecmanagersuite.it, intervallo odierno, verificare attività recente e fonti UTM. Non aspettarsi WhatsApp se manca sia la UTM sia il referrer riconoscibile. La fonte riguarda la pagina d'ingresso, senza persistenza personalizzata. Non sono ammessi altri valori o altre chiavi UTM.

Verificare apri-manuale, manuale-pdf, richiesta-beta (chiudere la mail senza inviare), apri-guida, apri-schermate, video-presentazione e video-breve. Verificare apri-store solo al collegamento Apple effettivo. Revocare e ripetere i clic, anche dopo ricarica. Nessun nuovo evento. Controllare la pagina privacy senza tracker.

## Rollback

Ora basta scartare l'anteprima. Per tornare alla prima integrazione in un ramo di prova usare git switch -c verifica-precedente cab015102b2a9556690cfdfa98574516308e88d3. Per rimuovere Umami dopo un futuro merge, creare un ramo da main aggiornato e usare git revert sul commit squash di integrazione oppure git revert -m 1 sul merge, previa verifica del primo genitore. Se i commit sono lineari annullare prima la qualifica poi cab0151. Non ripristinare file indiscriminatamente. Verificare che siano rimossi entrambi i riferimenti nelle cinque pagine, mantenere l'informativa sui dati già trattati, verificare assenza di richieste e funzionamento di PDF, video e beta. Pubblicare il rollback solo dopo autorizzazione. La rimozione non cancella le statistiche Cloud.
