# Sicherheit / Security – HEXBOO Linux Server Edition 5.0.0-beta7

Dieses Dokument beschreibt, was geprueft wurde und was nicht. Es ist keine Zusicherung der Fehlerfreiheit. / This document states what was checked and what was not. It is no guarantee of freedom from defects.

## 1. Anmeldung und Rechte / Authentication and authorisation
- Jede Route ausser einer kurzen, begruendeten Liste oeffentlicher Routen verlangt eine Anmeldung. Ein automatischer Test (`tests/test_zzz_security_matrix.py`) liest **alle** Routen aus der Schnittstellenbeschreibung und ruft sie ohne Anmeldung auf: alles ausser den eingetragenen oeffentlichen Routen muss 401/403 antworten. Neue Routen fallen dort sofort auf. / An automatic test reads all routes and calls them without login; everything except the listed public routes must answer 401/403. New routes are caught immediately.
- Oeffentlich sind nur: Gesundheitsprobe, Server-Identitaet (oeffentliche Angaben), oeffentliches CA-Zertifikat, Anmeldung, Beginn und Abfrage einer Kopplung (Abfrage nur mit geheimem `poll_secret`), Ersteinrichtung nur mit einmaligem Einrichtungscode, `bootstrap-status` (zwei Wahrheitswerte), statische Seiten. / Public: health probe, identity, public CA certificate, login, pairing start/poll, setup with one-time code, static pages.
- Alle Routen unter `/api/v1/admin/` lehnen einen normalen Benutzer mit 401/403 ab (Test). Es gibt keine Selbstregistrierung; ein Benutzer kann sich nicht zum Administrator machen (Test). Der letzte Administrator kann nicht deaktiviert werden. Passwortaenderung und Deaktivierung widerrufen Sitzungen.
- Fremde Profil-IDs: Favoriten, Profile und eigene Ordner gehoeren zum angemeldeten Benutzer; fremde Kennungen werden abgelehnt (Tests). / Foreign profile ids are rejected.
- Benutzer mit eingeschraenkten Quellen sehen weder in Senderlisten noch im TV-Guide noch unter `/api/v1/epg` Sender fremder Quellen (in Beta4 behoben und getestet).
- Es gibt keine Shell-Ausfuehrung ueber das Admin Center. Wartungsauftraege (Wiederherstellung, Update, Rollback) sind eine feste Liste und werden vom Verwaltungsprogramm `hexboo` mit Root-Rechten abgearbeitet; das Passwort einer Wiederherstellung steht nur kurz in einer Datei mit Rechten 0600.

## 2. Hochgeladene Dateien, Sicherungen, Pakete / Uploads, backups, packages
- **Sicherungen (.hxbak, tar.gz):** Beim Wiederherstellen werden Pfadangriffe (`..`, absolute Pfade, Laufwerkspfade), Symlinks, Hardlinks, Geraete- und FIFO-Eintraege abgelehnt; es gibt Grenzen fuer Anzahl, Einzel- und Gesamtgroesse; die tatsaechlich entpackte Groesse wird beim Schreiben erneut geprueft (Archivbomben). Getestet mit manipulierten Archiven (`tests/test_zzz_archive_security.py`). Sicherungen sind mit Passwort verschluesselt; falsches Passwort wird abgelehnt. / Backup extraction rejects traversal, links, devices, bombs; tested with manipulated archives.
- **Updatepakete (.hxupd):** Ed25519-Signatur ueber ein Manifest mit Pruefsummen; Pakete ohne Signatur, mit falschem Schluessel, veraenderten oder zusaetzlichen Dateien werden abgelehnt (Tests). Beim Entpacken sind nur normale Dateien und Ordner ohne `..`/absolute Pfade zulaessig, mit Groessenbegrenzung. Aus einem hochgeladenen Archiv wird nur die Datei `hexboo-update.hxupd` uebernommen, alles andere wird ignoriert.
- **EPG-Datei und M3U/ZIP-Vorschau:** Dateiendung, Groesse und Inhalt werden geprueft; der Dateiname wird auf den Basisnamen reduziert; Gzip-Bomben werden begrenzt (Tests).

## 3. Signierte Veroeffentlichung und Schluesselverwaltung / Signed releases and key management
- Das Installationspaket und jedes Update enthalten ein signiertes Manifest (Ed25519) mit SHA-256 jeder Datei. **Der private Signaturschluessel liegt nie im Installer, Update oder in diesen Dokumenten.** Dieses Beta ist mit einem **Entwicklungsschluessel** signiert; vor einer oeffentlichen Veroeffentlichung erzeugt der Herausgeber einen eigenen Schluessel und veroeffentlicht den Fingerabdruck getrennt vom Download (z. B. im Forenbeitrag). / This beta is signed with a development key; before a public release the publisher creates their own key and publishes the fingerprint separately from the download.
- **Unabhaengige Pruefung:** Ohne weitere Angabe prueft der Installer nur die innere Stimmigkeit und zeigt den Fingerabdruck. Das reicht nicht gegen einen Angreifer, der Dateien, Manifest **und** Schluessel gemeinsam austauscht. Deshalb gibt es:
  - `hexboo verify [ORDNER] --trusted-fingerprint SHA256:AB:CD:...` (oder `--trusted-key DATEI`): prueft Signatur und alle Pruefsummen und bricht bei abweichendem Schluessel ab; ohne root, ohne Installation.
  - `sudo bash install.sh --trusted-fingerprint ...` bzw. `--trusted-key DATEI`: dieselbe Pruefung **vor** jeder Aenderung am System.
  - Der Fingerabdruck muss aus einer zweiten Quelle stammen (nicht aus demselben Download). Updates pruefen danach gegen den bei der Installation gespeicherten Schluessel. Getestet (auch der Angriff mit ausgetauschtem Schluessel).
- Schluesselwechsel: Ein neues Update, das mit einem anderen Schluessel signiert ist, wird abgelehnt; ein Wechsel erfordert eine bewusste Neuinstallation/Reparatur mit dem neuen, unabhaengig bestaetigten Fingerabdruck.

## 4. Geheimnisse in Konfiguration und Protokollen / Secrets in configuration and logs
- Konfiguration `/etc/hexboo/hexboo.env` (0640, root:hexboo), der Sicherungsschluessel (0600), der private Schluessel der eigenen Zertifizierungsstelle (0600, nur root) und der Serverschluessel (0640, root:hexboo) sind nicht weltlesbar; der Installer legt die Rechte fest. Dass sie nach manuellen Aenderungen so bleiben, prueft `hexboo doctor` nicht.
- Protokolle und Diagnoseexporte werden bereinigt: Bearer-Tokens, `password=`, `token=`, `api_key=`, `secret=` (auch in Freitext), Zugangsdaten in URLs und MAC-Adressen werden geschwaerzt (Test). Der Diagnoseexport (`hexboo doctor --export`) enthaelt nur: Diagnosetext, Versionen, Konfiguration ohne Variablen mit KEY/SECRET/PASS/TOKEN im Namen, bereinigtes Dienstprotokoll und Hardwareangaben - keine Datenbank, keine Schluessel. Er enthaelt aber Adressen und Verzeichnisse Ihres Servers (z. B. Zertifikatsnamen); bitte vor dem Weitergeben durchsehen.
- `health` und `server/identity` geben keine internen Pfade, keine Prozesskennung und keine Geheimnisse aus (Test). Fehlerseiten enthalten keine Stapelspuren (Test).

## 5. Netz und Zugangsregeln / Network and access rules
- Nur HTTPS (eigene CA, eigenes oder oeffentliches Zertifikat); die Zertifikatspruefung wird nirgends abgeschaltet. Fremde Adressen als Quelle werden nur nach ausdruecklicher Freigabe zugelassen (private Adressbereiche sind standardmaessig gesperrt, Schutz vor Zugriffen auf interne Dienste).
- Eine Quelle darf mehrere eigene, autorisierte Zugaenge haben (je Zugang eigener Datensatz, Status, Kapazitaet); nach Ablehnung, Sperre oder Kapazitaetsgrenze eines Anbieters wird **nicht** auf andere Identitaeten ausgewichen, keine Rotation, keine Umgehung von Grenzen.

## 6. Bekannte Grenzen und offene Punkte / Known limits and open points
- Der Webplayer uebergibt Bild- und Streamtoken teils als Adressparameter (noetig fuer Medienelemente des Browsers); die Token sind kurzlebig und je Sitzung, erscheinen aber in Zugriffsprotokollen des Servers. Sie werden in Diagnoseexporten geschwaerzt.
- `GET /api/v1/health` nennt weiterhin den Port.
- Keine Pruefung durch Dritte: Dies ist eine Eigenpruefung (automatische Tests plus Durchsicht). Eine unabhaengige Sicherheitspruefung vor einer oeffentlichen Veroeffentlichung wird empfohlen.
- Nicht getestet: Let's-Encrypt-Ausstellung (braucht oeffentliche Infrastruktur), Verhalten hinter fremden Reverse-Proxys, Angriffe auf das Betriebssystem selbst.
