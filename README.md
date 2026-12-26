<p align="center"><img src="https://github.com/HEXB00/hexb00.github.io/blob/main/06-MEDIA/Banner/HEXBOO.gif?raw=true" alt="HEXBOO"></p>

# HEXBOO

[Official website](https://hexb00.github.io/) · [Downloads](https://hexb00.github.io/#downloads) · [Documentation](https://hexb00.github.io/#docs) · [Issues](https://github.com/HEXB00/hexb00.github.io/issues) · [Roadmap](ROADMAP.md)

**HEXBOO** is a self-hosted media server for Debian with a web player, an Admin Center and an Android TV / Fire TV app. It manages and plays **your own or authorised media sources**: live TV, films, series, programme guide (EPG).

HEXBOO ships **no channels, films, subscriptions or credentials.**

> **Status: public pre-release.** Linux server `5.0.0-beta8` (beta) · Android TV app `5.0.0-alpha10` (alpha) · API `3.1.0`.
> Bugs are possible. **The licence of the HEXBOO software has not been decided yet; HEXBOO is not offered as open source here.**

**Deutsch:** HEXBOO ist ein selbst gehosteter Medienserver für Debian mit Webplayer, Admin Center und App für Android TV / Fire TV – für **eigene oder autorisierte** Quellen. Es werden keine Inhalte, Abonnements oder Zugangsdaten mitgeliefert. Dokumentation auf Deutsch: siehe [Dokumentation](https://hexb00.github.io/#docs) bzw. das Komplettpaket. Öffentliche Vorabversion; die Lizenz ist noch nicht entschieden.

## HEXBOO Standalone — independent Android player

**1.0.0-alpha6** · Android 7.0+ · Android TV / Fire TV / smartphone / tablet. No HEXBOO Server required. Can be installed alongside TV Next.

- Live TV, films, series, XMLTV EPG, local source management for authorised sources.
- M3U/M3U8, TXT, JSON, Xtream and supported portal sources.
- 16 app and 16 player layouts, Layout Studio, remote and touch navigation, favourites, resume and encrypted backups.

**Alpha6:** Improved series import, earlier EPG loading, additional touch controls and the HEXBOO logo. Use **Vollbild** (full-screen preview) at the top of settings to see layout changes in real time. After updating, select **Jetzt aktualisieren** (refresh now) to reload series and EPG.

**Deutsch:** Serienimport und EPG verbessert, zusätzliche Touch-Steuerung und HEXBOO-Logo. Über **Vollbild** oben in den Einstellungen lassen sich Darstellungsänderungen direkt ansehen. Eigenständiger Player im HEXBOO VOID Design. Quellen direkt in der App einrichten; kein Server nötig. Alpha-Vorschau, im Emulator geprüft; Tests dieser Version auf realer TV-Hardware stehen aus.

| Download | File |
|---|---|
| [Standalone alpha6 APK](https://github.com/HEXB00/hexb00.github.io/releases/download/standalone-v1.0.0-alpha6/HEXBOO-Standalone-1.0.0-alpha6.apk) | Signed APK |
| [Documentation](https://github.com/HEXB00/hexb00.github.io/releases/download/standalone-v1.0.0-alpha6/HEXBOO-Standalone-1.0.0-alpha6-Dokumentation.zip) | Manual, compatibility, changelog, licence notices and SBOM |
| [SHA-256 checksums](https://github.com/HEXB00/hexb00.github.io/releases/download/standalone-v1.0.0-alpha6/SHA256SUMS-Standalone-alpha6.txt) | APK and documentation |

[Standalone release notes](https://github.com/HEXB00/hexb00.github.io/releases/tag/standalone-v1.0.0-alpha6) · [Official HEXBOO download portal](https://hexb00.github.io/#downloads)

## Preview 2 — what's new

- Fix permanent live-TV freeze when a source ends the live stream (app and webplayer); bounded reconnect and explicit failure reason.
- Fix Fire TV logo-layout crash and orphaned gateway process during channel switching.
- Report direct playback failures without automatic access switching; masked, limited diagnostic upload.
- Updated hardware diagnostic hint; API 3.1.0 unchanged, additive capabilities only.
- Quality → provider priority → playback memory ranking unchanged (code reviewed, no single end-to-end ranking test).

[Full release notes (DE/EN)](RELEASE-NOTES.md)

## Features

- Installer with a 21-step wizard, update with automatic backup and rollback, backups with checksum
- Own HTTPS certificate per installation, fingerprint check in the app, pairing by one-time code
- Admin Center (8 areas), web player, TV guide, user and source permissions
- Import of TXT, M3U and TuXBox JSON with import report
- Measured video quality, playback memory, session management, diagnostics
- Android TV app: 16 app layouts, 16 player layouts, Layout Studio, remote mapping
- After a refusal by a provider no other accesses are tried; no circumvention of restrictions

## Requirements

Debian 13 (amd64), at least 2 GB RAM (4 GB recommended), SSH and `sudo`. Android TV / Fire TV from Android 7.0 for the app (see *Limitations*).

## Install (short)

```
sha256sum -c SHA256SUMS.txt --ignore-missing
tar xzf HEXBOO-Linux-Installer-5.0.0-beta8.tar.gz
cd HEXBOO-Linux-Installer-5.0.0-beta8
sudo bash install.sh
```

Then open `https://SERVER:8443/setup`, paste the setup code, create the administrator. Install the APK, enter the server address, compare the fingerprint, pair with the code. Details: quick start and user manual (PDF, German and English).

## Downloads

[Official download portal / Offizielle Downloads](https://hexb00.github.io/#downloads) · [GitHub Releases](https://github.com/HEXB00/hexb00.github.io/releases)

Current preview: `v5.0.0-preview.2`. The server downloads below are independent of the Standalone pre-release. GitHub counts release asset downloads, not unique users.

| File | Purpose |
|---|---|
| [HEXBOO-Complete-5.0.0-beta8-alpha10.zip](01-COMPLETE/HEXBOO-Complete-5.0.0-beta8-alpha10.zip) | complete package |
| [Linux Installer beta8](02-LINUX/HEXBOO-Linux-Installer-5.0.0-beta8.tar.gz) | first installation |
| [Linux Updater beta8](02-LINUX/HEXBOO-Linux-Update-5.0.0-beta8.tar.gz) | update |
| [TV Next alpha10 APK](03-ANDROID-TV/HEXBOO-TV-Next-5.0.0-alpha10.apk) | Android TV / Fire TV app (signed) |
| [SHA256SUMS.txt](SHA256SUMS.txt) | checksums (paths relative to repo root) |

[Linux checksums](02-LINUX/SHA256SUMS.txt) · [APK checksum](03-ANDROID-TV/SHA256SUMS.txt) · [Release notes / Changelog](RELEASE-NOTES.md) · [Known issues](07-VERIFICATION/KNOWN-ISSUES-ZUSATZ.md)

## Limitations (honest)

According to the supplied release report: 174/174 Linux tests and 151/151 APK tests passed. Real Fire TV hardware tested using separate apps and synthetic sources. Beta6/beta7 → beta8 with existing data in VM and signed alpha9 → alpha10 in emulator passed.
**Not resolved:** original 10-second interruption root cause. **Not tested:** real-provider playback, in-place update on real Fire TV, real Intel hardware acceleration, Windows server 4.x with alpha10, Safari/iOS and Firefox. See [known issues](07-VERIFICATION/KNOWN-ISSUES-ZUSATZ.md) and [release status](https://hexb00.github.io/#status). The Admin Center and the app are mostly German.

## Reporting bugs

[Open an issue](https://github.com/HEXB00/hexb00.github.io/issues/new/choose) with version, steps, expected and actual behaviour and the output of `sudo hexboo doctor --export ~/diagnose.txt` – **remove addresses, names and credentials first.**

## Legal

For your own or authorised sources only. Provider limits and refusals are respected. Licence of the HEXBOO software: **undecided**. Third-party software: see the notices included in the release package.
