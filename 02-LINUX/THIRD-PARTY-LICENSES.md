# Komponenten Dritter / Third-party components

HEXBOO bringt **keine** fremden Programmpakete mit. Alle Abhaengigkeiten werden bei der Installation aus den Debian-13-Paketquellen des Systems installiert; dort liegen auch die vollstaendigen Lizenztexte (`/usr/share/doc/<Paket>/copyright`). / HEXBOO bundles **no** third-party packages. All dependencies are installed from the system's Debian 13 repositories during installation; the full licence texts are in `/usr/share/doc/<package>/copyright`.

| Komponente / Component | Debian-Paket / package | Lizenz laut Projekt / licence per project |
|---|---|---|
| Python | python3 | PSF-2.0 |
| FastAPI | python3-fastapi | MIT |
| Uvicorn | python3-uvicorn | BSD-3-Clause |
| uvloop | python3-uvloop | MIT / Apache-2.0 |
| httptools | python3-httptools | MIT |
| SQLAlchemy | python3-sqlalchemy | MIT |
| Pydantic | python3-pydantic | MIT |
| python-multipart | python3-python-multipart (nicht `python3-multipart`: das ist in Debian ein anderes Projekt / a different project in Debian) | Apache-2.0 |
| bcrypt | python3-bcrypt | Apache-2.0 |
| cryptography | python3-cryptography | Apache-2.0 / BSD-3-Clause |
| HTTPX | python3-httpx | BSD-3-Clause |
| psutil | python3-psutil | BSD-3-Clause |
| FFmpeg | ffmpeg | LGPL-2.1+ / GPL-2+ (je nach Debian-Build / depending on the Debian build) |
| Certbot (optional, nur bei Let's Encrypt) | certbot | Apache-2.0 |

Die Lizenzangaben sind die der Projekte und nicht gegen die installierten Versionen geprueft. Massgeblich sind die Dateien im installierten System. / The licence entries are the projects' declarations and have not been checked against the installed versions. The files on the installed system are authoritative.

## Mitgelieferte JavaScript-Bibliotheken / Bundled JavaScript libraries

Der Webplayer liefert diese Bibliotheken lokal aus (`/static/hls.min.js`, `/static/mpegts.min.js`). Es gibt keine Verbindung zu einem CDN. / The web player serves these libraries locally; there is no CDN connection.

| Bibliothek / Library | Version | Lizenz / Licence | Quelle / Source | Datei / File |
|---|---|---|---|---|
| hls.js | 1.7.5 | Apache-2.0 | npm-Paket `hls.js` (Pruefsumme gegen die Registry geprueft), Projekt https://github.com/video-dev/hls.js | `dist/hls.min.js` unveraendert |
| mpegts.js | 1.8.2 | Apache-2.0 (enthaelt es6-promise, MIT) | npm-Paket `mpegts.js` (Pruefsumme gegen die Registry geprueft), Projekt https://github.com/xqq/mpegts.js | `dist/mpegts.js` als `mpegts.min.js`, unveraendert |

Lizenztexte: `LICENSES/hls.js-1.7.5-LICENSE.txt`, `LICENSES/mpegts.js-1.8.2-LICENSE.txt`, `LICENSES/mpegts.js-1.8.2-bundled-notices.txt`. Apache-2.0 verlangt, die Lizenz und vorhandene Urheberrechts- und Hinweistexte beizulegen und Aenderungen kenntlich zu machen. Die Dateien sind nicht veraendert. / Apache-2.0 requires shipping the licence and existing copyright and notice texts and marking changes; the files are unmodified.
Die Lizenz von HEXBOO selbst legt der Herausgeber fest. / The licence of HEXBOO itself is decided by the publisher.


