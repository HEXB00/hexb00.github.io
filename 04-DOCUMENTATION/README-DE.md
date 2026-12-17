# HEXBOO – öffentliche Vorabversion 5.0.0-Preview

**HEXBOO** ist ein selbst gehosteter Medienserver für Debian mit Webplayer, Admin Center und einer App für Android TV / Fire TV. Er verwaltet und spielt **eigene oder dafür autorisierte Quellen** ab: Live-TV, Filme, Serien, Programmführer (EPG).

HEXBOO liefert **keine Sender, Filme, Abonnements oder Zugangsdaten**.

> **Status: öffentliche Vorabversion.** Linux Server **5.0.0-beta8** (Beta), Android TV App **5.0.0-alpha10** (Alpha). Fehler sind möglich. Die Lizenz der HEXBOO-Software ist noch nicht endgültig entschieden; HEXBOO ist hier **nicht** als Open Source veröffentlicht.

## Inhalt dieses Pakets

| Datei / Ordner | Zweck |
|---|---|
| `02-LINUX/HEXBOO-Linux-Installer-5.0.0-beta8.tar.gz` | Erstinstallation auf Debian 13 (amd64) |
| `02-LINUX/HEXBOO-Linux-Update-5.0.0-beta8.tar.gz` | Update einer bestehenden Installation |
| `03-ANDROID-TV/HEXBOO-TV-Next-5.0.0-alpha10.apk` | App für Android TV / Fire TV (signiert) |
| `Dokumentation/` | Schnellstart und Benutzerhandbuch (DE/EN, PDF), FAQ, Fehlerbehebung, Bekannte Probleme, Testbericht, Änderungsprotokoll, Kompatibilität |
| `Lizenzen/` | Lizenzen und Hinweise der Drittsoftware, SBOM |
| `SHA256SUMS.txt` | Prüfsummen aller Dateien (für `sha256sum -c` auf dem Server: die Datei in `Linux-Server`) |

## Schnellstart

1. Debian 13 (amd64) mit SSH und `sudo` bereitstellen.
2. Installer und `SHA256SUMS.txt` auf den Server kopieren, Prüfsumme prüfen (`sha256sum -c SHA256SUMS.txt --ignore-missing`).
3. `tar xzf HEXBOO-Linux-Installer-5.0.0-beta8.tar.gz && cd HEXBOO-Linux-Installer-5.0.0-beta8 && sudo bash install.sh`
4. Im Browser `https://SERVER:8443/setup` öffnen, Setup-Code einfügen, Administrator anlegen.
5. APK installieren, in der App Serveradresse eingeben, Fingerabdruck vergleichen, per Kopplungscode koppeln.

Ausführlich: `Dokumentation/HEXBOO-Schnellstart-DE.pdf` und `HEXBOO-Benutzerhandbuch-DE.pdf`.

## Funktionen (Auszug)

- Installer mit 21-Schritte-Assistent, Update mit automatischem Backup und Rollback, verschlüsselte Backups
- Eigenes HTTPS-Zertifikat je Installation, Fingerabdruck-Prüfung in der App, Kopplung per Code
- Admin Center (8 Bereiche), Webplayer, TV-Guide, Benutzer- und Quellenrechte
- Import von TXT, M3U und TuXBox-JSON mit Importbericht
- Gemessene Videoqualität, Wiedergabegedächtnis, Sitzungsverwaltung, Diagnose
- App: 16 App-Layouts, 16 Player-Layouts, Layout Studio, Fernbedienungsbelegung

## Anforderungen und Grenzen

Debian 13 amd64, 2 GB RAM (4 GB empfohlen). Echte Fire-TV-Hardware mit Test-Apps und lokalen Testquellen geprüft. App-Upgrade nur im Emulator. Echte Anbieter und Hardwarebeschleunigung nicht getestet. Siehe [Release-Status](https://hexb00.github.io/#status).

## Fehler melden

Beschreiben Sie Version, Schritte, erwartetes und tatsächliches Verhalten. Hängen Sie die Ausgabe von `sudo hexboo doctor --export ~/diagnose.txt` an und **entfernen Sie vorher Adressen, Namen und Zugangsdaten**.

## Rechtliches

Nur für eigene oder autorisierte Quellen verwenden. Drittsoftware-Lizenzen: `Lizenzen/`.
