# HEXBOO Linux Server Edition: Update

The update is its own package: `HEXBOO-Linux-Update-<VERSION>.tar.gz`. There is no update server and no automatic online update. You download the package yourself and apply it locally.

## Procedure
```
sha256sum -c SHA256SUMS.txt
tar xzf HEXBOO-Linux-Update-<VERSION>.tar.gz
cd HEXBOO-Linux-Update-<VERSION>
sudo bash update.sh
```
The wizard:
1. detects the installation (also with custom paths and ports) and reads the installed version,
2. shows the new version and verifies checksums and signature against the installed key,
3. checks compatibility (minimum version, API major version) and free disk space,
4. shows the required changes and asks about active playback sessions,
5. creates a backup automatically (database snapshot, settings, encrypted backup),
6. stops the service, replaces the program files, runs database migrations, adds new settings with defaults and keeps existing ones,
7. starts the service and checks health, web player, Admin Center and API,
8. compares table counts before and after the update.

**On any error** after the stop, the wizard restores program, database and settings of the previous version, restarts, checks health and records the result (exit code 4). Manually: `sudo hexboo rollback`.

## Data is kept
Users, roles, providers and access data, catalogues, channels, films, series, favourites, folders, links, EPG sources and mappings, histories, playback memory, network and port values, certificates and performance profiles stay unchanged. An existing database is never replaced by an empty one.

## Several versions at once
Updates may skip versions as long as the package's minimum version is met. Otherwise the wizard names the intermediate version.

## In the Admin Center
Under *Einstellungen & Wartung > Updates & Rollback* you see versions, last update and last backup. You can upload a locally downloaded package there. It is verified cryptographically and installed only after your explicit confirmation through the restricted maintenance service. No online query is made.

## Repeatable
An update can be started again after an abort. `sudo hexboo repair` restores account, directories, services and schedules; if program files are missing or changed (`hexboo doctor` reports this via checksums), `sudo hexboo repair --from <installer folder or update package>` restores them.

If an update fails, the wizard automatically returns to the old version (exit code 4), removes the unused new program directory and leaves data, settings and ports unchanged.
