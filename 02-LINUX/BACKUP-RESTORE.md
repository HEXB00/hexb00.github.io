# Backup und Wiederherstellung / Backup and restore

**Aufbewahrung und Grenzen (Beta4, auf Debian geprueft) / Retention and limits (Beta4, tested on Debian):**
- Nur automatische Sicherungen (`HEXBOO-AUTO-*`) altern nach den Einstellungen aus (Anzahl 1-50, Tage 1-3650, Standard 5 / 30); die neueste bleibt immer erhalten. Manuelle Sicherungen sowie Sicherungen vor Update und vor Wiederherstellung werden **nie** automatisch geloescht - auch nicht beim Erstellen einer Sicherung im Admin Center (in einem fruehen Beta4-Stand war das dort anders; behoben). / Only automatic backups age out; manual, pre-update and pre-restore backups are never deleted automatically.
- Vor jeder Sicherung wird der freie Platz geprueft (mindestens 1,5 x Datenbankgroesse + 256 MB); sonst Abbruch mit Meldung. Eine abgebrochene oder nicht verifizierte Sicherung bleibt nie als Datei zurueck; Reste (`.part`) zaehlen nicht als Sicherung und werden spaeter entfernt. / Free space is checked first; an aborted or unverified backup never remains as a file.
- Eine beschaedigte, abgeschnittene oder mit falschem Passwort geoeffnete Sicherung wird bei der Wiederherstellung abgelehnt, bevor etwas veraendert wird; Datenbestand und Dienst bleiben unveraendert. / A damaged, truncated or wrongly unlocked backup is rejected before anything changes.
- Der Zeitplan laeuft ueber `hexboo-daily.timer` (taeglich, Standard 04:51 +/- Zufall) und kann mit `sudo systemctl start hexboo-daily.service` sofort ausgeloest werden; eine zweite Ausfuehrung innerhalb von 20 Stunden (taeglich) bzw. 6 Tagen 20 Stunden (woechentlich) erzeugt keine neue Sicherung. / The schedule runs via `hexboo-daily.timer`; a second run within 20 hours creates no new backup.

Alle Sicherungen liegen lokal (Standard `/var/backups/hexboo`) und werden nie automatisch ins Internet uebertragen. / All backups stay local (default `/var/backups/hexboo`) and are never sent to the internet automatically.

## Arten / Kinds
- **Vollstaendig / Full:** Datenbank, Einstellungen, Zertifikate (Dateiendung `.hxbak`).
- **Teilweise / Selective:** Bereiche waehlbar: `config` (Einstellungen), `users` (Benutzer, Favoriten, Ordner, Verlauf), `catalog` (Medienkatalog und Verknuepfungen), `epg`, `access` (Zugangsverwaltung), `playback_memory`, `certs`.
- **Vor Update / Before update:** entsteht automatisch.
- **Zeitplan / Scheduled:** taeglich, mit Aufbewahrung nach Anzahl und Tagen. Es werden nur automatische Sicherungen gealtert; die neueste bleibt immer erhalten. Manuelle Sicherungen werden nie automatisch geloescht.

Jede Sicherung wird konsistent aus einem Datenbank-Schnappschuss erstellt (keine Kopie der laufenden Datei), mit Pruefsumme (`.sha256`), Platzpruefung und Integritaetspruefung. Sie ist mit einem Passwort verschluesselt. / Every backup is made from a consistent database snapshot (not a copy of the live file), with checksum, space check and integrity check, and is encrypted with a password.

## Erstellen / Create
```
sudo hexboo backup                       # interaktiv / interactive
sudo hexboo backup --scope epg,config    # teilweise / selective
sudo hexboo backup-key                   # Schluessel fuer automatische Sicherungen anzeigen / show key for automatic backups
```
Oder im Admin Center unter *Einstellungen & Wartung > Backup & Restore*. / Or in the Admin Center under *Einstellungen & Wartung > Backup & Restore*. Externe Laufwerke und eigene Verzeichnisse sind ueber das Verzeichnis der Sicherungen (`--backup-dir`) moeglich.

## Wiederherstellen / Restore
```
sudo hexboo restore                      # Auswahl, Zusammenfassung, Sicherheitssicherung, dann Wiederherstellung
```
Ohne Rueckfragen (Skript, Serverumzug) / non-interactive (scripts, server move):
```
sudo env HXPW="<Passwort oder HXKEY-...>" hexboo restore /pfad/datei.hxbak --yes --password-env HXPW [--scope users,epg] [--base-url https://neue-adresse:8443]
```
`--password-env` nennt eine Umgebungsvariable, nie das Passwort selbst. Ein falsches Passwort aendert nichts (Rueckgabewert 1). / `--password-env` names an environment variable, never the password itself. A wrong password changes nothing (exit code 1).

- Vor dem Ueberschreiben zeigt der Assistent eine Zusammenfassung und legt eine Sicherheitssicherung des aktuellen Zustands an.
- Teile aus einer Vollsicherung koennen einzeln zurueckgespielt werden.
- Die Adresse des Zielsystems (Server-URL, Ports, Pfade) bleibt die des neuen Servers.
- **Zertifikate werden nie blind ueberschrieben.** Ein gesichertes Zertifikat wird nur installiert, wenn es die Namen des neuen Servers abdeckt und Sie zustimmen. Sonst behaelt der Server sein eigenes Zertifikat.

## Serverumzug / Moving to a new server
1. Auf dem neuen Debian-13-Rechner den Installer ausfuehren (leere Installation). / Run the installer on the new Debian 13 machine.
2. Sicherung dorthin kopieren und `sudo hexboo restore` ausfuehren. / Copy the backup over and run `sudo hexboo restore`.
3. Hardware und Netzwerk werden neu geprueft (`hexboo hardware`, `hexboo network`). / Hardware and network are re-checked.
4. Bei geaenderter IP oder anderem Namen wird das Zertifikat neu ausgestellt (`hexboo cert`). Apps muessen sich danach einmal neu verbinden, weil jede Installation eine eigene Zertifizierungsstelle hat. / On a changed IP or name the certificate is re-issued; apps must reconnect once because each installation has its own CA.

Das Backup-Passwort wird nirgends gespeichert. Ohne Passwort ist eine Sicherung nicht lesbar. / The backup password is stored nowhere. Without it a backup cannot be read.
