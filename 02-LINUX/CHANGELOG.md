# Changelog

## 5.0.0-beta8

API 3.1.0 (unveraendert, nur additive Felder / unchanged, additive fields only). Fehlerbehebungs-Update gegenueber Beta7 (Server, Webplayer, Befehl hexboo hardware; Admin Center und Installer unveraendert) / bug-fix update over Beta7 (server, webplayer, hexboo hardware command; Admin Center and installer unchanged).

- DE: **Behoben: Live-TV blieb im Webplayer dauerhaft auf einem Standbild stehen, wenn die Quelle den Live-Strom beendete** (z. B. Quelle schliesst die Verbindung, Einmal-Link verbraucht). Live hat kein regulaeres Ende: Der Webplayer verbindet sich jetzt innerhalb derselben Sitzung begrenzt neu (hoechstens 2 Versuche ohne 60 s stabile Wiedergabe dazwischen, 2 s Abstand bei voruebergehenden Fehlern, abschaltbar ueber „Automatisch neu verbinden bei Abbruch“). Danach oder bei einer Ablehnung endet die Wiedergabe kontrolliert mit dem tatsaechlichen Grund. Manuelles Beenden und Senderwechsel loesen keine Neuverbindung aus. Filme und Serien: unveraendert.
- DE: **Server: Ein beendeter Live-Strom wird beim erneuten Abruf derselben Sitzung vor der Antwort neu geoeffnet.** Scheitert das, kommt der echte Grund als HTTP-Status mit Fehlerkoerper nach API-Vertrag (`detail`, `code`, `message`, `retryable`) an, statt einer leeren Antwort mit Status 200: verbrauchter Einmal-Link `410 LIVE_SOURCE_LINK_CONSUMED` (der Anbieter wird dafuer nicht erneut kontaktiert), Ablehnung der Quelle mit deren Status (z. B. 403), voruebergehende Fehler 5xx mit `retryable: true`. Ablehnungen werden je Sitzung gemerkt, weitere Abrufe kontaktieren den Anbieter nicht. Es werden keine anderen Zugaenge oder Quellen ausprobiert. Laufende Stroeme, Erststart, Filme, Serien und Spulen sind unveraendert. Wird die Sitzung waehrend des Neuoeffnens beendet (Zurueck, Senderwechsel), raeumt der Server den neu gestarteten Prozess sofort auf (kein verwaister FFmpeg-Prozess, keine wiederbelebte Sitzung).
- EN: **Fixed: live TV in the webplayer froze on a still image when the source ended the live stream** (e.g. the source closed the connection, one-time link consumed). Live has no regular end: the webplayer now reconnects within the same session, limited (at most 2 attempts without 60 s of stable playback in between, 2 s apart on temporary errors, can be turned off with the setting "Automatisch neu verbinden bei Abbruch" (reconnect automatically on interruption)). After that, or on a refusal, playback stops in a controlled way with the actual reason. Manual stop and channel switch never trigger a reconnect. Movies and series: unchanged.
- EN: **Server: an ended live stream is reopened before the answer when the same session requests it again.** If that fails, the real reason arrives as HTTP status with an API-contract error body (`detail`, `code`, `message`, `retryable`) instead of an empty 200 response: consumed one-time link `410 LIVE_SOURCE_LINK_CONSUMED` (the provider is not contacted again for it), source refusal with its status (e.g. 403), temporary 5xx errors with `retryable: true`. Refusals are remembered per session; further requests do not contact the provider. No other access or source is tried. Running streams, first start, movies, series and seeking are unchanged. If the session is stopped while it is being reopened (Back, channel switch), the server cleans up the newly started process at once (no orphaned FFmpeg process, no revived session).
- DE: **Wiedergabefehler der TV-App werden jetzt erfasst, ohne Quellen- oder Zugangswechsel.** Neue reine Fehlermeldung `POST /api/v1/playback/failure` mit `report_only=true` (Merkmal `playback_failure_report_only`): Sitzung wird beendet, Fehler eingeordnet (Ablehnung, Anbieterlimit, abgelaufener Link, Quelle nicht verfuegbar, Netzwerk, Stream-Ende, Decoder, lokal). Das Wiedergabegedaechtnis lernt nur aus technischen Fehlern (Decoderfehler nur fuer die betroffene Geraeteplattform); Ablehnungen und Limits gehen an den Anbieterschutz. Es wird nichts neu reserviert, keine MAC abgekuehlt und nie auf einen anderen Zugang gewechselt. Die bisherige Fehlermeldung ohne `report_only` bleibt unveraendert.
- DE: **Diagnoseprotokolle der TV-App kommen im Admin Center an** (`/api/v1/client/logs`, Merkmal `client_logs`). Adressen werden serverseitig zusaetzlich auf Schema/Host/Port gekuerzt.
- DE: `hexboo hardware` nennt die passenden Treiberpakete, wenn eine Intel/AMD-Grafik ohne VA-API-Treiber vorhanden ist (keine automatische Installation; Beschleunigung wird weiterhin nur nach bestandenem Funktionstest genutzt).
- EN: **TV app playback failures are now recorded without changing source or access.** New pure failure report `POST /api/v1/playback/failure` with `report_only=true` (feature `playback_failure_report_only`): the session is ended and the failure classified (refusal, provider limit, expired link, source unavailable, network, stream end, decoder, local). Playback memory only learns from technical failures (decoder failures only for the affected device platform); refusals and limits go to the provider guard. Nothing is re-reserved, no MAC is cooled down and access is never switched. The existing failure call without `report_only` is unchanged.
- EN: **TV app diagnostic logs now reach the Admin Center** (`/api/v1/client/logs`, feature `client_logs`). Addresses are additionally shortened to scheme/host/port on the server.
- EN: `hexboo hardware` names the matching driver packages when Intel/AMD graphics without a VA-API driver are present (no automatic installation; acceleration is still only used after passing the functional test).

## 5.0.0-beta7

API 3.1.0 (unveraendert / unchanged). Nur ein Fehlerbehebungs-Update gegenueber Beta6 / bug-fix-only update over Beta6.

- DE: **Behoben: Faellt bei der Live-Wiedergabe die erste Quelle aus und der Server wechselt auf eine Quelle ohne Zugangskennung (z. B. eine M3U-Quelle), antwortete er mit HTTP 500 statt die Wiedergabe fortzusetzen.** Ursache: Die Failover-Protokollierung griff auf eine nicht vorhandene Zugangskennung zu. Jetzt wird die Quelle ohne Kennung korrekt genutzt. Regressionstest ergaenzt. Sonst keine Aenderung gegenueber Beta6.
- DE: **Behoben: Der lokale Diagnose-Testplayer im Admin Center (Diagnose & System) lieferte HTTP 500**, weil er ein unter Linux nicht vorhandenes Python-Modul suchte. Er nutzt jetzt das installierte FFmpeg. Regressionstest ergaenzt.
- EN: **Fixed: when the first live source failed and the server switched to a source without an access identifier (for example an M3U source), it answered with HTTP 500 instead of continuing playback.** Cause: failover logging accessed a non-existent access identifier. The source without an identifier is now used correctly. Regression test added. No other change over Beta6.
- EN: **Fixed: the local diagnostic test player in the Admin Center (Diagnose & System) returned HTTP 500** because it looked for a Python module that does not exist on Linux. It now uses the installed FFmpeg. Regression test added.
- DE: Einrichtungsassistent: veralteter Hinweis "Je Quelle wird genau eine Zugangskennung verwendet" entfernt (seit Beta6 koennen mehrere eigene Zugaenge je Quelle gespeichert werden). Der Diagnose-Teststream wird kleiner und schneller erzeugt (Zeitlimit 120 s).
- EN: Setup wizard: removed outdated note "exactly one access identity per source" (since Beta6 several own accesses can be stored per source). The diagnostic test stream is generated smaller and faster (120 s time limit).
## 5.0.0-beta6

API 3.1.0 (unveraendert / unchanged; die Antwort des TXT-Imports hat zusaetzliche Felder / the TXT import response has additional fields).

- DE: **Behoben: Mehrere eigene, autorisierte Zugaenge (MACs) desselben Anbieters wurden beim Import verworfen, nur der erste blieb erhalten.** Ursache war eine Beta-Regel „genau ein aktiver Zugang je Quelle“ im Import und als eindeutiger Datenbankindex. Jeder Zugang hat jetzt wieder einen eigenen Datensatz mit eigenem Status, eigener Kapazitaet und eigenen Sitzungen. Der Index wird beim Start entfernt; vorhandene Daten bleiben unveraendert. Bei Beta5 nicht gespeicherte Eintraege muessen erneut importiert werden (Duplikate werden erkannt).
- DE: Importbericht je Quelle und gesamt: `macs_received`, `macs_added`, `macs_duplicates`, `macs_rejected` (ungueltig), `macs_stored_total`; die Summe aus gespeichert, Duplikaten und abgelehnten ergibt die empfangenen Eintraege. Getestet synthetisch mit 1, 10, 100 und 500 Eintraegen, ohne externe Anfragen.
- DE: Nach einer Ablehnung (403/Authentifizierung, 456, Sperre, Limit) wird sofort nicht mehr auf einen anderen Zugang desselben Anbieters ausgewichen (bisher erst nach dem zweiten Auth-Fehler).
- DE: Wiedergabegedaechtnis: Erfahrungswerte altern (volle Wirkung 14 Tage, danach abnehmend), technische Wiedergabefehler senken den Stabilitaetswert bekannter Quellen; die Erfahrungswerte sind nur Sortierhilfe und kein Berechtigungsnachweis. Sicherung, Wiederherstellung und Neustart erhalten sie (getestet).
- DE: Admin Center: Das Feld fuer manuelle Zugaenge nimmt mehrere Zeilen. Fehlercode `ONE_ACCESS_PER_SOURCE` heisst jetzt `SOURCE_EXISTS` (nur: je Portal-Adresse eine aktive Quelle).
- EN: **Fixed: several own authorised accesses (MACs) of the same provider were dropped on import, only the first one was kept.** Cause was a beta rule "exactly one active access per source" in the import and as a unique database index. Every access has its own record again, with its own status, capacity and sessions. The index is removed at start; existing data stays unchanged. Entries not stored by Beta5 have to be imported again (duplicates are detected).
- EN: Import report per source and in total: `macs_received`, `macs_added`, `macs_duplicates`, `macs_rejected` (invalid), `macs_stored_total`; stored + duplicates + rejected equals received. Tested synthetically with 1, 10, 100 and 500 entries, no external requests.
- EN: After a refusal (403/authentication, 456, block, limit) the server no longer switches to another access of the same provider at once (before: only after the second auth failure).
- EN: Playback memory: experience values age (full weight for 14 days, then decreasing); technical playback errors lower the stability of known sources; experience values only sort candidates and are no proof of authorisation. Backup, restore and restart keep them (tested).
- EN: Admin Center: the manual access field takes several lines. Error code `ONE_ACCESS_PER_SOURCE` is now `SOURCE_EXISTS` (only: one active source per portal address).
## 5.0.0-beta5

API 3.1.0 (unveraendert / unchanged).

- DE: Kopplung: Die Kopplungs-Schnittstelle (`pair/start`, `pair/poll`, Freigabe im Admin Center) wurde mit der oeffentlichen Android-App (HEXBOO TV Next 5.0.0-alpha6) gegen eine frisch eingerichtete Instanz geprueft, inklusive Zertifikatserneuerung mit derselben CA.
- DE: `vod/reserve` liefert fuer Quellen ohne MAC nun ebenfalls `stalker_grant: null` plus `browser_notice` (vorher ein leerer Zugang mit interner Quelladresse). Der Hinweis nennt `POST /api/v1/web/play`. Vertrag: Abschnitt zu Staffeln in Serienlisten und zur Wiedergabe ueber den Server im API-CONTRACT.
- EN: Pairing: the pairing interface (`pair/start`, `pair/poll`, approval in the Admin Center) was verified with the public Android app (HEXBOO TV Next 5.0.0-alpha6) against a freshly set-up instance, including certificate renewal with the same CA.
- EN: `vod/reserve` now also returns `stalker_grant: null` plus `browser_notice` for sources without a MAC (before: an empty grant carrying the internal source address). The notice names `POST /api/v1/web/play`. Contract: sections on seasons in series lists and on playback through the server in the API-CONTRACT.

## 5.0.0-beta4

API 3.1.0 (nur additive Aenderungen gegenueber 3.0.0 / additive changes only).

- DE: Schnittstelle: Fehlerantworten tragen zusaetzlich `code`, `message`, `retryable`; `server/identity` liefert `server_id` und `tls.fingerprint_sha256`; `health` liefert `features` und keine internen Angaben mehr; `channels?epg_description=true` liefert die Beschreibung der laufenden Sendung; Fehlermeldungen auf Englisch mit `X-Hexboo-Lang: en` oder `Accept-Language: en`.
- DE: Leistung bei grossen Katalogen (getestet bis 500 000 Filme/Serien und 20 000 Sender, synthetisch): Senderliste mit EPG zwischengespeichert, EPG-Abfrage in Bloecken (vorher Fehler bei sehr vielen Sendern), TV-Guide und Status ohne Anstau bei gleichzeitigen Anfragen, Indexaufbauten nacheinander, geringerer Speicherbedarf bei vielen gleichzeitigen Clients. Siehe DATABASE-ARCHITECTURE.md.
- DE: Sicherheit: Der TV-Guide und /api/v1/epg zeigten eingeschraenkten Benutzern auch Sender fremder Quellen; behoben. Passwoerter und Tokens in Freitext-Protokollmeldungen werden geschwaerzt. `hexboo verify` und `hexboo install --trusted-fingerprint/--trusted-key` pruefen ein Paket gegen einen unabhaengig erhaltenen Schluessel. Automatische Sicherheitsmatrix ueber alle Routen, manipulierte Archive. Siehe SECURITY.md.
- DE: Behoben: `playback/reserve` lieferte bei Quellen ohne MAC (Direktlink, M3U, Xtream) HTTP 500; jetzt 200 ohne `stalker_grant` (`mac_slot_id` null). Unbehandelte Serverfehler liefern JSON (`SERVER_ERROR`) und werden samt Aufrufweg bereinigt protokolliert, ohne Details an den Client.
- DE: Behoben: Das Erstellen einer Sicherung im Admin Center konnte manuelle und Vor-Update-Sicherungen nach Anzahl/Alter loeschen; es altern nur noch automatische Sicherungen (samt Pruefsummendatei). Abgebrochene oder nicht verifizierte Sicherungen hinterlassen keine Datei.
- DE: Zertifikatswechsel (`hexboo cert ...`, Netzwerkmenue) mit Rueckfall auf den vorherigen Stand, wenn der Dienst das neue Zertifikat nicht ausliefert.
- DE: Webplayer: Die Sendersuche fragt jetzt auch den Server ab (vorher nur die ersten 200 geladenen Sender). Admin Center und Webplayer: weitere englische Texte; eigene Anfragen tragen die gewaehlte Sprache (`X-Hexboo-Lang`).
- EN: Fixed: `playback/reserve` returned HTTP 500 for sources without a MAC (direct link, M3U, Xtream); now 200 without `stalker_grant` (`mac_slot_id` null). Unhandled server errors return JSON (`SERVER_ERROR`) and are logged (sanitised, with call path) without details to the client.
- EN: Fixed: creating a backup in the Admin Center could delete manual and pre-update backups by count/age; only automatic backups age out now (with their checksum file). Aborted or unverified backups leave no file.
- EN: Certificate change (`hexboo cert ...`, network menu) falls back to the previous state if the service does not serve the new certificate.
- EN: Web player: channel search now also queries the server (before: only the first 200 loaded channels). More English texts in Admin Center and web player; own requests carry the chosen language (`X-Hexboo-Lang`).
- EN: API: error responses additionally carry `code`, `message`, `retryable`; `server/identity` returns `server_id` and `tls.fingerprint_sha256`; `health` returns `features` and no internals; `channels?epg_description=true` returns the description of the running programme; English error messages with `X-Hexboo-Lang: en` or `Accept-Language: en`.
- EN: Performance with large catalogues (tested up to 500,000 movies/series and 20,000 channels, synthetic): channel list with EPG cached, EPG lookup in blocks (previously failed with very many channels), TV guide and status without pile-up under concurrent requests, index builds run one after another, lower memory with many concurrent clients. See DATABASE-ARCHITECTURE.md.
- EN: Security: the TV guide and /api/v1/epg also showed channels of other sources to restricted users; fixed. Passwords and tokens in free-text log messages are masked. `hexboo verify` and `hexboo install --trusted-fingerprint/--trusted-key` check a package against an independently obtained key. Automatic security matrix over all routes, manipulated archives. See SECURITY.md.

## 5.0.0-beta3

- DE: Wiederherstellung per Kommandozeile ohne Rueckfragen (hexboo restore DATEI --yes --password-env VAR [--scope ...] [--base-url https://...]) fuer Serverumzug und Skripte.
- DE: Nach einem fehlgeschlagenen Update wird das nicht verwendete neue Programmverzeichnis entfernt; der alte Stand und alle Daten bleiben unveraendert.
- EN: Non-interactive restore on the command line (hexboo restore FILE --yes --password-env VAR [--scope ...] [--base-url https://...]) for server moves and scripts.
- EN: After a failed update the unused new program directory is removed; the old state and all data stay unchanged.
- DE: Admin Center und Webplayer haben einen Sprachschalter DE | EN (/static/i18n.js, eigener Code); Installer, Update-, Reparatur-, Backup- und Restore-Assistent nehmen --lang de|en.
- DE: hexboo doctor prueft die Programmdateien gegen Pruefsummen; hexboo repair --yes; hexboo uninstall --purge funktioniert auch nach einer Deinstallation ohne Purge.
- DE: Der oft abgefragte Client-EPG-Status wird 15 Sekunden zwischengespeichert (bei tausenden Sendern vorher mehrere Sekunden pro Abfrage).
- EN: Admin Center and web player have a DE | EN language switch (/static/i18n.js, own code); the installer, update, repair, backup and restore wizards accept --lang de|en.
- EN: hexboo doctor checks program files against checksums; hexboo repair --yes; hexboo uninstall --purge also works after an uninstall without purge.
- EN: The frequently polled client EPG status is cached for 15 seconds (several seconds per call with thousands of channels before).

## 5.0.0-beta2

Ergebnisse der ersten Abnahme auf Debian 13. / Results of the first acceptance on Debian 13.

- Behoben: Auf Debian 13 liefert das Paket `python3-multipart` ein anderes Projekt. Der Installer nutzt `python3-python-multipart` und prueft nach der Paketinstallation, ob alle Python-Module vorhanden sind. / Fixed: on Debian 13 the package `python3-multipart` is a different project. The installer now uses `python3-python-multipart` and checks that all Python modules are present after installing packages.
- Behoben: Der Installer erzeugte beim ersten Start Bytecode-Dateien im Installationsordner und brach mit "Nicht aufgefuehrte Datei" ab. / Fixed: the installer wrote bytecode files into its own folder and aborted with "file not listed".
- Behoben: Live-Sender aus M3U-/Direktlinks ohne Zugangskennung liessen sich nicht abspielen (Fehler 503). / Fixed: live channels from M3U/direct links without an access identity could not be played (error 503).
- Sicherheit: Benutzernamen werden geprueft (Zeichen, Laenge, Gross-/Kleinschreibung), nach einer Passwortaenderung werden alle Geraete abgemeldet, ein Passwort hat 8 bis 128 Zeichen. Es gibt weiterhin keine offene Registrierung; der erste Administrator entsteht nur mit dem Einrichtungscode. / Security: user names are validated, a password change signs out all devices, passwords must be 8 to 128 characters. There is still no open registration; the first administrator is created only with the setup code.
- Webplayer: hls.js 1.7.5 und mpegts.js 1.8.2 werden lokal ausgeliefert (kein CDN). / Web player: hls.js 1.7.5 and mpegts.js 1.8.2 are served locally (no CDN).

## 5.0.0-beta1

Erste Veroeffentlichungsfassung der HEXBOO Linux Server Edition. / First release of the HEXBOO Linux Server Edition.

- Server, Admin Center und Webplayer fuer Debian 13 (amd64), native systemd-Installation, kein Docker. / Server, Admin Center and web player for Debian 13 (amd64), native systemd install, no Docker.
- Installationsassistent mit 21 Schritten (Deutsch/Englisch), nicht interaktiver Modus, Hauptmenue, Kommandozeilenprogramm `hexboo`. / 21-step installer wizard (German/English), non-interactive mode, main menu, `hexboo` command line tool.
- Getrennte Pakete: Installer und Update. Es wird keine Android-App ausgeliefert; die App (HEXBOO TV Next) wird getrennt veroeffentlicht. / Separate packages: installer and update. No Android app is shipped; the app (HEXBOO TV Next) is published separately.
- Update ohne Datenverlust: Pruefsumme und Signatur, automatische Sicherung, Migration, Gesundheitspruefung, automatischer Rollback. / Update without data loss: checksum and signature, automatic backup, migration, health check, automatic rollback.
- Sicherungssystem: vollstaendig und teilweise, verschluesselt, mit Pruefsumme, Aufbewahrung, Zeitplan; Wiederherstellung auch auf einem neuen Server. / Backup system: full and selective, encrypted, checksums, retention, schedule; restore also on a new server.
- Zentrales EPG auf dem Server: mehrere XMLTV-Quellen mit Prioritaet, automatische Aktualisierung, Zuordnung, Zeitzonen, Verwaltung im Admin Center. Webplayer und App lesen dieselben gespeicherten Daten. / Central server-side EPG: several XMLTV sources with priority, automatic refresh, mapping, time zones, management in the Admin Center. Web player and app read the same stored data.
- HTTPS ist Standard (eigene, pro Installation erzeugte Zertifizierungsstelle, eigenes Zertifikat, benutzerdefiniertes Zertifikat oder Let's Encrypt). Es gibt keine Telemetrie. / HTTPS is the default (per-installation CA and certificate, custom certificate or Let's Encrypt). There is no telemetry.

Geaenderte Vorgaben gegenueber dem Windows-Server / Differences from the Windows server:

- Pro Quelle genau eine Zugangsidentitaet; keine MAC-Pools, keine automatische Rotation, keine Massentests. / Exactly one access identity per source; no MAC pools, no rotation, no bulk tests.
- Kein PostgreSQL, kein Portal-Manager; Datenhaltung in SQLite (WAL). / No PostgreSQL, no portal manager; data is kept in SQLite (WAL).
- Kein APK-Management, kein APK-Download im Webplayer. / No APK management, no APK download in the web player.
- Oberflaeche derzeit nur auf Deutsch (Installer: Deutsch/Englisch). / UI is German only for now (installer: German/English).
