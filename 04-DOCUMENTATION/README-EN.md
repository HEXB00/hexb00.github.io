# HEXBOO – public pre-release 5.0.0-Preview

**HEXBOO** is a self-hosted media server for Debian with a web player, an Admin Center and an app for Android TV / Fire TV. It manages and plays **your own or authorised sources**: live TV, films, series, programme guide (EPG).

HEXBOO ships **no channels, films, subscriptions or credentials**.

> **Status: public pre-release.** Linux Server **5.0.0-beta8** (beta), Android TV app **5.0.0-alpha10** (alpha). Bugs are possible. The licence of the HEXBOO software is not finally decided; HEXBOO is **not** published as open source here.

## Contents of this package

| File / folder | Purpose |
|---|---|
| `02-LINUX/HEXBOO-Linux-Installer-5.0.0-beta8.tar.gz` | first installation on Debian 13 (amd64) |
| `02-LINUX/HEXBOO-Linux-Update-5.0.0-beta8.tar.gz` | update of an existing installation |
| `03-ANDROID-TV/HEXBOO-TV-Next-5.0.0-alpha10.apk` | app for Android TV / Fire TV (signed) |
| `Dokumentation/` | quick start and user manual (DE/EN, PDF), FAQ, troubleshooting, known issues, test report, changelog, compatibility |
| `Lizenzen/` | licences and notices of third-party software, SBOM |
| `SHA256SUMS.txt` | checksums of all files (for `sha256sum -c` on the server use the file in `Linux-Server`) |

## Quick start

1. Provide Debian 13 (amd64) with SSH and `sudo`.
2. Copy the installer and `SHA256SUMS.txt` to the server, check the checksum (`sha256sum -c SHA256SUMS.txt --ignore-missing`).
3. `tar xzf HEXBOO-Linux-Installer-5.0.0-beta8.tar.gz && cd HEXBOO-Linux-Installer-5.0.0-beta8 && sudo bash install.sh`
4. Open `https://SERVER:8443/setup` in the browser, paste the setup code, create the administrator.
5. Install the APK, enter the server address in the app, compare the fingerprint, pair with the pairing code.

In detail: `Dokumentation/HEXBOO-Quickstart-EN.pdf` and `HEXBOO-User-Manual-EN.pdf`.

## Features (excerpt)

- Installer with a 21-step wizard, update with automatic backup and rollback, encrypted backups
- Own HTTPS certificate per installation, fingerprint check in the app, pairing by code
- Admin Center (8 areas), web player, TV guide, user and source permissions
- Import of TXT, M3U and TuXBox JSON with import report
- Measured video quality, playback memory, session management, diagnostics
- App: 16 app layouts, 16 player layouts, Layout Studio, remote mapping

## Requirements and limits

Debian 13 amd64, 2 GB RAM (4 GB recommended). **Not tested:** in-place app update on real Fire TV, real providers, hardware acceleration, ARM and other distributions. Separate test apps were tested on real Fire TV hardware. See the [release status](https://hexb00.github.io/#status).

## Reporting bugs

Describe version, steps, expected and actual behaviour. Attach the output of `sudo hexboo doctor --export ~/diagnose.txt` and **remove addresses, names and credentials first**.

## Legal

Use only for your own or authorised sources. Third-party licences: `Lizenzen/`.
