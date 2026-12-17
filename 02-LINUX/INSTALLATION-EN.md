# HEXBOO Linux Server Edition: Installation

## Requirements
- Debian 13 (amd64), a minimal install is enough. Other systems are not supported.
- Root rights (`sudo`), internet access for installing packages from the Debian repositories.
- Recommended: at least 2 GB RAM and 5 GB free space for program and database (rule of thumb, not measured).

## Install
1. Download the archive and `SHA256SUMS.txt`. Compare the checksum:
   ```
   sha256sum -c SHA256SUMS.txt
   ```
2. Unpack and run:
   ```
   tar xzf HEXBOO-Linux-Installer-<VERSION>.tar.gz
   cd HEXBOO-Linux-Installer-<VERSION>
   sudo bash install.sh
   ```
3. The wizard guides you through 21 steps: language, directories, network, HTTPS, performance profile and administrator. It shows a summary before changing the system. Use the arrow keys and Enter.
4. At the end the wizard shows the address and a setup code. Open the address in a browser and create the administrator account and server address there.

After installation the server is **empty**: no providers, no channels, no users except the administrator.

## Important notes
- **Check the fingerprint:** on first installation the wizard shows the fingerprint of the release signing key. Compare it with the value in the publisher's release notice. All later updates are checked against the key that is already installed.
- **Verify independently (recommended):** the fingerprint should come from a second source (not from the same download). Check without installing: `python3 -B -I -c "import sys; sys.path.insert(0,'.'); from hexctl.cli import main; sys.exit(main())" verify . --trusted-fingerprint SHA256:AB:CD:...` in the unpacked folder (after installation simply `hexboo verify FOLDER --trusted-fingerprint ...`). Or verify while installing: `sudo bash install.sh --trusted-fingerprint SHA256:AB:CD:...` (aborts before any change if the key does not match). Instead of the fingerprint you can pass `--trusted-key FILE` with the public key. See SECURITY.md.
- No network settings or disks are changed. Foreign services are never overwritten; the wizard reports ports that are in use.
- HTTPS port: default 8443. The server only listens on the local network unless you explicitly allow internet access.
- The Android app is not part of this package.

## Non-interactive
```
sudo bash install.sh --yes --lang en --port 8443 --profile balanced
```
More options: `--http-port`, `--data-dir`, `--cache-dir`, `--log-dir`, `--backup-dir`, `--bind`, `--https local|custom|letsencrypt`, `--cert-file`, `--key-file`, `--domain`, `--email`, `--names`, `--allow-internet`, `--admin-user`.

## Commands
`hexboo status`, `hexboo doctor`, `hexboo logs -f`, `hexboo backup`, `hexboo restore`, `hexboo update <package>`, `hexboo rollback`, `hexboo network`, `hexboo cert`, `hexboo performance`, `hexboo hardware`, `hexboo uninstall`. Without arguments `hexboo` opens the main menu.
Exit codes: 0 ok, 1 error, 2 usage, 3 not installed or no root, 4 update rolled back, 5 service not answering, 6 cancelled.

## Already installed?
The wizard detects an existing installation and offers update, repair, backup, restore or cancel. It never overwrites automatically. A reinstall with data loss needs explicit confirmation.

## Uninstall
`sudo bash uninstall.sh` removes the program. Data, backups and settings are kept. `--purge` removes them too (after confirmation). Leftover data can be removed later as well: run `sudo bash uninstall.sh --purge` from the installer folder.

## Language
The installer and the update, repair, backup and restore wizards are German and English. The language comes from the installation (`HEXBOO_LANG`); for one call use `--lang de|en`, e.g. `sudo bash update.sh --lang en`. The Admin Center and the web player have a DE | EN switch at the bottom left (remembered in the browser); their English texts cover the labels, while server messages and data are partly still German.

## Changing the certificate safely
- `sudo hexboo cert status|renew|local|custom <crt> <key>|letsencrypt <domain> [email]`. The certificate is swapped while running (new connections use it within about 10 seconds, no restart). The old state is remembered first; if the service does not serve the new certificate or an error occurs, the previous state and setting are restored automatically. Unreadable files, mismatching certificate/key pairs and expired certificates are rejected before anything changes.
- Extra names or addresses for the own certificate (e.g. for an emulator): set `HEXBOO_CERT_NAMES=name1,192.0.2.10` in `/etc/hexboo/hexboo.env`, then `sudo hexboo cert local`. The own certificate authority stays the same; already paired apps keep trusting it.
- Let's Encrypt needs a public domain and port 80 reachable from the internet (`certbot`); it was **not** tested against Let's Encrypt itself. Tested: input validation, certbot-style layout, deployment, renewal through the deploy hook, rejection of a broken pair.
