# TROUBLESHOOTING / Fehlerbehebung

Allgemein zuerst / First of all: `sudo hexboo status` und `sudo hexboo doctor`.

## Installation

| Symptom | Ursache / Cause | Lösung / Fix |
|---|---|---|
| `sudo: command not found` | `sudo` fehlt / not installed | `su -`, `apt install sudo`, `usermod -aG sudo USER`, neu anmelden / log in again |
| Installer endet mit Rückgabewert 3 | kein Root oder falsches System / no root or wrong system | mit `sudo` starten; Debian 13 amd64 verwenden |
| Warnung „zu wenig Arbeitsspeicher“ / low memory warning | unter ca. 2 GB RAM | mehr RAM geben oder Profil „Eco“ wählen |
| Prüfsumme stimmt nicht / checksum mismatch | Download oder Übertragung beschädigt | erneut laden/kopieren, nie eine Datei mit falscher Prüfsumme installieren |
| Port belegt / port in use | anderer Dienst auf 8443 | `--port` ändern / choose another port |
| Fingerabdruck des Schlüssels abweichend / key fingerprint differs | falsches oder manipuliertes Paket | **abbrechen**, Paket neu beziehen |

## Browser

| Symptom | Lösung / Fix |
|---|---|
| Zertifikatswarnung / certificate warning | normal; Fingerabdruck vergleichen (`sudo hexboo cert status`), Ausnahme für diesen Server zulassen |
| Seite nicht erreichbar / page unreachable | `sudo hexboo status`; richtige Adresse und Port; Firewall: Port 8443 freigeben |
| Setup-Code abgelaufen / setup code expired | `sudo hexboo setup-code` |
| Anmeldung schlägt fehl / login fails | Benutzername/Passwort prüfen; zu viele Versuche: kurz warten (HTTP 429) |

## App (Android TV / Fire TV)

| Symptom | Lösung / Fix |
|---|---|
| Installation „App nicht installiert“ / not installed | gleiche App schon mit anderem Schlüssel installiert: erst deinstallieren, Einstellungen vorher sichern |
| „Ungueltige Adresse“ | Format prüfen: Name oder IP, optional `:Port` |
| Warnung zu geändertem Zertifikat / changed certificate | Zertifizierungsstelle hat sich geändert (Neuinstallation?). Fingerabdruck neu vergleichen, erst dann bestätigen |
| Kopplungscode abgelehnt / rejected | 10 Minuten, einmalig; neuen Code erzeugen; im Admin Center Benutzer wählen |
| Keine Sender / no channels | Quellen im Admin Center einrichten und Katalog laden; Benutzer hat keine Quellenrechte? („Zugänge“) |
| Kein EPG / no EPG | „EPG-Verwaltung“: Quelle einrichten, Sender zuordnen |
| „Wiedergabe nicht moeglich“ | Admin Center „5. Wiedergabe & Streams“ und `sudo hexboo logs -f`; Quelle testen |
| Schwarzes Bild, Ton läuft / black picture, sound plays | anderes Player-Layout oder Qualitätsmodus testen; Hardware-Decoder des Geräts kann abweichen (geräteabhängig; keine vollständige Decoder-/Hardware-Kompatibilitätsprüfung) |

## Server

| Symptom | Lösung / Fix |
|---|---|
| Dienst läuft nicht / service down | `sudo hexboo restart`, `sudo hexboo logs -n 100` |
| Update schlägt fehl / update fails | wird automatisch zurückgerollt (Rückgabewert 4); `sudo hexboo doctor` |
| Nach Update Probleme / problems after update | `sudo hexboo rollback` (Programm und Datenbank der Vorversion) |
| Programmdateien verändert / files modified | `sudo hexboo repair` |
| Backup einspielen auf anderem Rechner / restore on another machine | Sicherungsschlüssel (`backup-key`) oder Backup-Passwort nötig |
| Speicher voll / disk full | Backups auslagern, Cache in „6. Server & Leistung → Speicher“ prüfen |
| Wenig RAM / little RAM | `sudo hexboo performance eco` |

## Quellen / Sources

| Symptom | Lösung / Fix |
|---|---|
| `SOURCE_EXISTS` | pro Portal-Adresse nur eine aktive Quelle |
| Import: viele „abgelehnt“ / many rejected | Zeilen ungültig (Format prüfen), Duplikate werden getrennt gezählt |
| Anbieter lehnt ab / sperrt / provider refuses or blocks | **nicht erzwingen**; HEXBOO probiert keine anderen Zugänge; später erneut, Berechtigung prüfen |

## Fehlerbericht / Bug report

`sudo hexboo doctor --export ~/diagnose.txt` ausführen, Ergebnis **vor dem Weitergeben prüfen und private Daten entfernen** (Adressen, Namen, Zugangsdaten). / Run `sudo hexboo doctor --export ~/diagnose.txt`; **review it and remove private data** (addresses, names, credentials) before sharing.
