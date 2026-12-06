# Archivio clienti — prototipo

Archivio documentale per lo studio: una **stanza cifrata per ogni cliente**, accessibile solo allo studio e a quel cliente, con un **registro attività** che traccia accessi, caricamenti, download, modifiche ed eliminazioni.

## Come aprirlo

L'app è un unico file, `index.html`, senza dipendenze da installare.

- **In locale:** dalla cartella `archivio-clienti` avvia un server e apri `http://localhost:8000`. La cifratura del browser richiede `localhost` o `https`.
  ```bash
  python3 -m http.server 8000
  ```
- **Online:** pubblica la cartella su un hosting statico con https, per esempio GitHub Pages.

Al primo avvio l'app crea un archivio di prova:

| Utente | Password | Ruolo | Chiave della stanza |
|---|---|---|---|
| `studio` | `studio2026` | Studio (vede tutte le stanze) | — |
| `rossi` | `rossi2026` | Cliente Rossi S.r.l. | `stanza-rossi` |
| `viapo` | `viapo2026` | Cliente Condominio Via Po 12 | `stanza-po` |

Il pulsante **Azzera archivio di prova**, in fondo alla pagina, cancella tutto e ricrea i dati di esempio.

## Funzioni

**Accesso**
- Login con nome utente e password. Le password sono salvate solo come impronta PBKDF2.
- Il cliente vede solo la propria stanza; lo studio le vede tutte.
- Disconnessione automatica dopo 15 minuti di inattività.
- Lo studio può revocare o riattivare l'accesso di un cliente, ad esempio a fine mandato.

**File**
- Ogni stanza ha una chiave condivisa tra studio e cliente. I file vengono cifrati con AES-256-GCM **prima** di essere salvati: senza la chiave restano illeggibili.
- Caricamento con trascinamento o selezione. Un file con lo stesso nome diventa una nuova versione.
- Storico delle versioni, con download di ciascuna.
- Rinomina, eliminazione nel cestino e ripristino.
- Eliminazione definitiva, riservata allo studio.

**Registro attività**
- Registra 17 tipi di evento: accesso, uscita, disconnessione automatica, accesso negato, apertura stanza, chiave errata, caricamento, nuova versione, download, rinomina, eliminazione, ripristino, eliminazione definitiva, creazione stanza, revoca e riattivazione accesso, esportazione registro.
- Per ogni evento salva data e ora, utente, ruolo, stanza, file e dettaglio.
- **Catena di impronte SHA-256:** ogni evento incorpora l'impronta del precedente. Il pulsante *Verifica integrità* segnala se qualcuno ha modificato o cancellato righe del registro.
- Filtri per stanza, azione e testo libero.
- Riepilogo degli ultimi 7 giorni, con i tentativi respinti evidenziati.
- Esportazione CSV pronta per Excel (separatore `;`, include l'impronta di ogni evento).

## Limiti del prototipo

Questo è un **prototipo dimostrativo**, non va usato con dati reali di clienti.

- **Tutto resta nel browser:** utenti, file e registro sono salvati in IndexedDB su un solo dispositivo. Studio e cliente non condividono davvero l'archivio, perché manca un server.
- **Autenticazione solo locale:** il controllo della password avviene nel browser, quindi non protegge da chi ha accesso al dispositivo.
- **Registro solo a prova di manomissione:** la catena di hash rivela una modifica, ma non impedisce a chi controlla il dispositivo di riscriverla per intero. In produzione il registro va salvato su un server, in sola aggiunta.
- **Nomi in chiaro:** i nomi dei file sono visibili nei metadati; il contenuto è cifrato.

## Verso una versione reale

Per l'uso con i clienti servono:

1. **Server e database nell'UE**, ad esempio Supabase (regione Francoforte), con:
   - autenticazione e 2FA;
   - storage per i file cifrati;
   - regole di accesso per riga (*row level security*): ogni cliente legge solo la propria stanza.
2. **Cifratura lato client mantenuta come qui:** il server conserva solo dati cifrati.
3. **Registro scritto dal server** in una tabella in sola aggiunta, con indirizzo IP, e senza possibilità di modifica nemmeno per lo studio.
4. **Adempimenti GDPR:**
   - accordo sul trattamento dei dati (DPA) con il fornitore;
   - informativa che citi il registro degli accessi;
   - tempi di conservazione dei log fissati per iscritto;
   - aggiornamento del registro dei trattamenti (art. 30).

In alternativa, un servizio pronto come Tresorit Engage o Nextcloud con modulo di audit offre le stesse garanzie senza sviluppo.
