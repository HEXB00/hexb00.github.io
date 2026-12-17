# HEXBOO Preview 2 — Linux 5.0.0-beta8 / TV Next 5.0.0-alpha10

**Pre-release / Vorabversion** · API 3.1.0 · Android versionCode 10.

## Deutsch — Änderungen

- Dauerhaftes Standbild am Ende eines Live-Streams in APK und Webplayer korrigiert. Begrenzte Wiederverbindung bei technischen Unterbrechungen; danach tatsächlicher Fehlergrund.
- Server liefert bei fehlgeschlagenem Neuöffnen den Fehlergrund statt einer leeren Erfolgsmeldung. Bereinigung beim Stoppen und Senderwechsel korrigiert.
- Fire-TV-Absturz bei sehr schmaler Logo-Spalte behoben.
- Wiedergabefehler werden an den eigenen Server gemeldet und klassifiziert (report-only, kein automatischer Zugangswechsel).
- Begrenzter, maskierter Diagnose-Upload an das Admin Center; über Diagnose-Protokoll deaktivierbar.
- Hardware-Diagnose mit VA-API-/Quick-Sync-Treiberhinweis; keine automatische Treiberinstallation.
- Filme/Serien, Admin Center und Installer-Skripte im Wesentlichen unverändert; API 3.1.0 mit zusätzlichen optionalen Fähigkeiten.
- Qualität → Anbieterpriorität → Wiedergabegedächtnis unverändert (Code-Prüfung; kein einzelner End-to-End-Test).

## English — changes

Permanent live-stream-end still image fixed in TV Next and webplayer; bounded reconnect and explicit failure reason. Gateway cleanup fixed when stopping/switching channels. Fixed a logo-layout crash on Fire TV. Direct-play failure reporting is report-only; masked, bounded client diagnostics. Hardware diagnostics now show a driver hint. No automatic access identity switching on error reports.

## Installation und Update / Install and update

Debian 13 (amd64), kein `.deb`-Paket / no `.deb` package.

```bash
# Neuinstallation / fresh install
tar xzf HEXBOO-Linux-Installer-5.0.0-beta8.tar.gz
cd HEXBOO-Linux-Installer-5.0.0-beta8
sudo bash install.sh

# Update (beta6/beta7), legt vorher ein Backup an / makes a backup first
sudo hexboo update HEXBOO-Linux-Update-5.0.0-beta8.tar.gz
# Zurück / roll back
sudo hexboo rollback
```

Android TV / Fire TV: APK über die vorhandene alpha9 installieren, nicht vorher deinstallieren. / Install the APK over alpha9; do not uninstall first.

## Tests / limitations

Release report: 174/174 Linux tests, 151/151 APK tests. Separate test apps on real Fire TV hardware with local synthetic sources; server upgrades beta6/beta7 to beta8 tested with existing data in VM; signed app upgrade alpha9 to alpha10 tested in emulator only. Original 10-second interruption root cause remains unconfirmed. Real-provider playback, in-place update on real Fire TV, real Intel hardware acceleration, Windows server 4.x with alpha10 and Safari/iOS/Firefox not verified. Unattended installer with `--admin-user` waits unless `HEXBOO_ADMIN_PASSWORD` is set. See [known issues](07-VERIFICATION/KNOWN-ISSUES-ZUSATZ.md) and [test report](07-VERIFICATION/RELEASE-TEST-REPORT.md).

## Downloads

[Official portal](https://hexb00.github.io/#downloads) · [Linux installer](02-LINUX/HEXBOO-Linux-Installer-5.0.0-beta8.tar.gz) · [Linux update](02-LINUX/HEXBOO-Linux-Update-5.0.0-beta8.tar.gz) · [Signed APK](03-ANDROID-TV/HEXBOO-TV-Next-5.0.0-alpha10.apk) · [Complete package](01-COMPLETE/HEXBOO-Complete-5.0.0-beta8-alpha10.zip) · [Checksums](SHA256SUMS.txt).

## Verification

APK SHA-256: `7bbef09a1426c1b7dc45f605b38b9b35a467358e06d8877bf2981b3af4fcf597`
APK certificate (unchanged): `bd10b6a1598818fab554dc68dec64d8812d175e26b0c08222a0c7c97d5c10015`
Installer: `92294a0a6edace9ff6dd359a50e6e62da35c4f9128fa787e8be91cd4e78f9903`
Updater: `41e3e25524fedb75e2e4f4fd7d3783eb08cd71702ac3ccc68c2721578b2a63a8`
Complete ZIP: `5cbec821a110bb5ccd8fa497b32629d20cb39f194e799895ae54d078519cadd0`

No media, subscriptions or credentials included. Only own or authorised sources. Software licence undecided; not published as open source.
