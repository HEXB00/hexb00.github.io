# HEXBOO Linux Server Edition: Installation

## Voraussetzungen
- Debian 13 (amd64), minimale Installation reicht. Andere Systeme sind nicht freigegeben.
- Root-Rechte (`sudo`), Internetzugang fuer die Paketinstallation aus den Debian-Quellen.
- Empfohlen: mindestens 2 GB RAM und 5 GB freier Platz fuer Programm und Datenbank (Richtwert, nicht gemessen).

## Installation
1. Archiv und `SHA256SUMS.txt` herunterladen. Pruefsumme vergleichen:
   ```
   sha256sum -c SHA256SUMS.txt
   ```
2. Entpacken und starten:
   ```
   tar xzf HEXBOO-Linux-Installer-<VERSION>.tar.gz
   cd HEXBOO-Linux-Installer-<VERSION>
   sudo bash install.sh
   ```
3. Der Assistent fuehrt in 21 Schritten durch Sprache, Verzeichnisse, Netzwerk, HTTPS, Leistungsprofil und Administrator. Vor jeder Aenderung am System zeigt er eine Zusammenfassung. Bedienung mit Pfeiltasten und Eingabetaste.
4. Am Ende zeigt der Assistent die Adresse und einen Einrichtungscode. Oeffnen Sie die Adresse im Browser und legen Sie dort Administratorkonto und Server-Adresse fest.

Der Server ist nach der Installation **leer**: keine Anbieter, keine Sender, keine Benutzer ausser dem Administrator.

## Wichtige Hinweise
- **Fingerabdruck pruefen:** Bei der Erstinstallation zeigt der Assistent den Fingerabdruck des Veroeffentlichungsschluessels. Vergleichen Sie ihn mit dem Wert in den Veroeffentlichungshinweisen des Herausgebers. Alle spaeteren Updates pruefen gegen den bereits installierten Schluessel.
- **Unabhaengig pruefen (empfohlen):** Der Fingerabdruck sollte aus einer zweiten Quelle stammen (nicht aus demselben Download). Pruefen ohne Installation: `python3 -B -I -c "import sys; sys.path.insert(0,'.'); from hexctl.cli import main; sys.exit(main())" verify . --trusted-fingerprint SHA256:AB:CD:...` im entpackten Ordner (nach der Installation einfach `hexboo verify ORDNER --trusted-fingerprint ...`). Oder die Pruefung gleich beim Installieren: `sudo bash install.sh --trusted-fingerprint SHA256:AB:CD:...` (bricht vor jeder Aenderung ab, wenn der Schluessel nicht passt). Statt des Fingerabdrucks kann `--trusted-key DATEI` mit dem oeffentlichen Schluessel angegeben werden. Siehe SECURITY.md.
- Es werden keine Netzwerkeinstellungen und keine Festplatten veraendert. Fremde Dienste werden nicht ueberschrieben; belegte Ports meldet der Assistent.
- HTTPS-Port: Standard 8443. Der Server lauscht nur im lokalen Netz, solange Sie den Zugriff aus dem Internet nicht ausdruecklich erlauben.
- Die Android-App ist nicht Teil dieses Pakets.

## Nicht interaktiv
```
sudo bash install.sh --yes --lang de --port 8443 --profile balanced
```
Weitere Optionen: `--http-port`, `--data-dir`, `--cache-dir`, `--log-dir`, `--backup-dir`, `--bind`, `--https local|custom|letsencrypt`, `--cert-file`, `--key-file`, `--domain`, `--email`, `--names`, `--allow-internet`, `--admin-user`.

## Befehle
`hexboo status`, `hexboo doctor`, `hexboo logs -f`, `hexboo backup`, `hexboo restore`, `hexboo update <Paket>`, `hexboo rollback`, `hexboo network`, `hexboo cert`, `hexboo performance`, `hexboo hardware`, `hexboo uninstall`. Ohne Argument oeffnet `hexboo` das Hauptmenue.
Rueckgabewerte: 0 in Ordnung, 1 Fehler, 2 falsche Bedienung, 3 nicht installiert oder keine Root-Rechte, 4 Update zurueckgerollt, 5 Dienst antwortet nicht, 6 abgebrochen.

## Bereits installiert?
Der Assistent erkennt eine bestehende Installation und bietet Update, Reparatur, Sicherung, Wiederherstellung oder Abbruch an. Es wird nie automatisch ueberschrieben. Eine Neuinstallation mit Datenverlust erfordert eine ausdrueckliche Bestaetigung.

## Deinstallation
`sudo bash uninstall.sh` entfernt das Programm. Daten, Sicherungen und Einstellungen bleiben erhalten. Mit `--purge` wird auch das geloescht (nach Rueckfrage). Das Loeschen der uebrig gebliebenen Daten geht auch spaeter noch: `sudo bash uninstall.sh --purge` aus dem Installer-Ordner.

## Sprache
Installer, Update-, Reparatur-, Backup- und Restore-Assistent sind deutsch und englisch. Die Sprache stammt aus der Installation (`HEXBOO_LANG`); fuer einen Aufruf gilt `--lang de|en`, z. B. `sudo bash update.sh --lang en`. Admin Center und Webplayer haben unten links einen Schalter DE | EN (wird im Browser gemerkt); ihre englischen Texte decken die Beschriftungen ab, Meldungen aus dem Server und Daten bleiben teils deutsch.

## Zertifikat sicher wechseln / Changing the certificate safely
- `sudo hexboo cert status|renew|local|custom <crt> <key>|letsencrypt <domain> [e-mail]`. Das Zertifikat wird im laufenden Betrieb ausgetauscht (neue Verbindungen nutzen es nach hoechstens ca. 10 Sekunden, kein Neustart). Vorher wird der alte Stand gemerkt; liefert der Dienst das neue Zertifikat nicht aus oder tritt ein Fehler auf, wird der vorherige Stand samt Einstellung automatisch wiederhergestellt. Unlesbare Dateien, nicht zusammenpassende Zertifikat/Schluessel-Paare und abgelaufene Zertifikate werden vor jeder Aenderung abgelehnt.
- Zusaetzliche Namen oder Adressen fuer das eigene Zertifikat (z. B. fuer einen Emulator): in `/etc/hexboo/hexboo.env` `HEXBOO_CERT_NAMES=name1,192.0.2.10` setzen, dann `sudo hexboo cert local`. Die eigene Zertifizierungsstelle bleibt dieselbe; bereits gekoppelte Apps vertrauen weiter.
- Let's Encrypt: braucht eine oeffentliche Domain und aus dem Internet erreichbaren Port 80 (`certbot`); das wurde ohne oeffentliche Infrastruktur **nicht** gegen Let's Encrypt getestet. Geprueft wurden Eingabepruefung, Ablage wie von certbot, Uebernahme, Erneuerung ueber den Deploy-Hook und die Ablehnung eines defekten Paares.
