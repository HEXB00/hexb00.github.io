# FAQ / Häufige Fragen · Frequently asked questions

## Deutsch

**Was ist HEXBOO?**
Ein selbst gehosteter Server (Debian) mit Admin Center, Webplayer und Android-TV-/Fire-TV-App für **eigene oder autorisierte** Medienquellen: Live-TV, Filme, Serien, EPG.

**Enthält HEXBOO Sender, Filme oder Zugänge?**
Nein. Es werden keine Inhalte, Abonnements oder Zugangsdaten mitgeliefert. Sie tragen nur Quellen ein, für die Sie berechtigt sind.

**Ist HEXBOO Open Source? Welche Lizenz gilt?**
Die Lizenz der HEXBOO-Software ist noch nicht endgültig entschieden. Bis dahin wird sie nicht als Open Source bezeichnet. Enthaltene Drittsoftware steht unter eigenen Lizenzen (`THIRD-PARTY-NOTICES.txt`).

**Ist das fertig?**
Nein, es ist eine öffentliche Vorabversion: Server Beta, App Alpha. Siehe `KNOWN-ISSUES.md`.

**Welche Hardware brauche ich?**
Debian 13 amd64, mindestens 2 GB RAM (4 GB empfohlen). Andere Verteilungen und ARM sind nicht getestet.

**Läuft die App auf meinem Fire TV?**
Vorgesehen ist Android 7.0 oder neuer. Alpha10 wurde im Android-9-Emulator und mit einer separaten Test-App auf echter Fire-TV-Hardware geprüft. Das Upgrade auf echter Hardware ist noch nicht geprüft.

**Funktioniert Let's Encrypt?**
Die Funktion ist vorhanden, wurde aber nicht gegen den echten Dienst getestet.

**Gibt es Hardwarebeschleunigung?**
Der Server erkennt Beschleuniger und nutzt nur Verfahren, die eine Probeumwandlung bestehen. Auf echter Grafikhardware wurde das nicht getestet.

**Warum warnt der Browser vor dem Zertifikat?**
Jeder Server erzeugt ein eigenes Zertifikat mit eigener Zertifizierungsstelle. Vergleichen Sie den Fingerabdruck und lassen Sie die Ausnahme nur für diesen Server zu. Die Zertifikatsprüfung der App lässt sich nicht abschalten.

**Wie koppele ich ein Gerät?**
App: Serveradresse → Fingerabdruck bestätigen → „Mit Kopplungscode koppeln“. Admin Center → „6. Server & Leistung“ → Karte „Gerät koppeln“: Code eintragen, Benutzer wählen, „Gerät freigeben“. Der Code gilt 10 Minuten, einmalig.

**Wie aktualisiere ich?**
Server: `sudo hexboo update PAKET.tar.gz` (automatisches Backup, automatischer Rollback bei Fehler). App: APK über die alte installieren.

**Was tun bei einer Sperre oder Ablehnung durch den Anbieter?**
Nichts erzwingen. HEXBOO probiert nach einer Ablehnung keine anderen Zugänge aus und umgeht keine Beschränkungen. Warten Sie, prüfen Sie Ihre Berechtigung beim Anbieter.

**Wo sind meine Daten?**
`/var/lib/hexboo` (Datenbank), `/etc/hexboo` (Konfiguration, Schlüssel), `/var/backups/hexboo` (Sicherungen). Es gibt keine Telemetrie.

**Wie melde ich Fehler?**
Version, Schritte, erwartetes und tatsächliches Verhalten, dazu `sudo hexboo doctor --export ~/diagnose.txt`. Entfernen Sie vorher private Adressen, Namen und Zugangsdaten.

## English

**What is HEXBOO?**
A self-hosted server (Debian) with Admin Center, web player and an Android TV / Fire TV app for **your own or authorised** media sources: live TV, films, series, EPG.

**Does HEXBOO include channels, films or access?**
No. No content, subscriptions or credentials are shipped. You only add sources you are entitled to use.

**Is HEXBOO open source? Which licence applies?**
The licence of the HEXBOO software has not been finally decided. Until then it is not called open source. Bundled third-party software is under its own licences (`THIRD-PARTY-NOTICES.txt`).

**Is it finished?**
No, it is a public pre-release: server beta, app alpha. See `KNOWN-ISSUES.md`.

**What hardware do I need?**
Debian 13 amd64, at least 2 GB RAM (4 GB recommended). Other distributions and ARM are untested.

**Does the app run on my Fire TV?**
Android 7.0 or newer is intended. Alpha10 was tested in an Android 9 emulator and as a separate test app on real Fire TV hardware. In-place upgrade on real hardware is not yet verified.

**Does Let's Encrypt work?**
The feature exists but was not tested against the real service.

**Is there hardware acceleration?**
The server detects accelerators and uses only methods that pass a trial conversion. This was not tested on real graphics hardware.

**Why does the browser warn about the certificate?**
Each server creates its own certificate with its own certificate authority. Compare the fingerprint and allow the exception for this server only. The app's certificate check cannot be disabled.

**How do I pair a device?**
App: server address → confirm fingerprint → "Mit Kopplungscode koppeln". Admin Center → "6. Server & Leistung" → card "Gerät koppeln": enter code, choose user, "Gerät freigeben". The code is valid 10 minutes, single use.

**How do I update?**
Server: `sudo hexboo update PACKAGE.tar.gz` (automatic backup, automatic rollback on failure). App: install the APK over the old one.

**What if the provider blocks or refuses access?**
Do not force anything. After a refusal HEXBOO does not try other accesses and does not circumvent restrictions. Wait and check your entitlement with the provider.

**Where is my data?**
`/var/lib/hexboo` (database), `/etc/hexboo` (configuration, keys), `/var/backups/hexboo` (backups). There is no telemetry.

**How do I report bugs?**
Version, steps, expected and actual behaviour, plus `sudo hexboo doctor --export ~/diagnose.txt`. Remove private addresses, names and credentials first.
