# Lizenzübersicht (Entscheidungsgrundlage, keine Rechtsberatung)

Stand 2026-12-13. Die Lizenz von HEXBOO selbst ist **nicht** entschieden; bis dahin sind alle Pakete „Entwicklungsstand“, nicht für die Veröffentlichung gedacht.

## 1. Was tatsächlich mitgeliefert wird

### HEXBOO TV Next APK (Alpha10; Abhängigkeiten unverändert seit Alpha9)
| Baustein | Lizenz | Pflichten bei Weitergabe |
|---|---|---|
| AndroidX (core, activity, lifecycle, security-crypto), Jetpack Compose, TV-Material | Apache-2.0 | Lizenztext + Hinweise beilegen, Änderungen kennzeichnen (keine Änderungen) |
| Media3 / ExoPlayer (exoplayer, hls, ui, datasource-okhttp) | Apache-2.0 | wie oben |
| OkHttp 4.12 (+ Okio) | Apache-2.0 | wie oben |
| Kotlin-Standardbibliothek, kotlinx.coroutines | Apache-2.0 | wie oben |
| **Public Suffix List (Daten `publicsuffixes.gz`, von OkHttp mitgeliefert)** | **MPL-2.0** (nicht in der POM deklariert; gefunden durch Prüfung des fertigen APK, `okhttp3/internal/publicsuffix/NOTICE`) | Lizenztext (`MPL-2.0.txt`) und Hinweis auf die Quelle beilegen; Datei unverändert; MPL gilt nur für diese Datei, nicht für den App-Code – proprietäre Weitergabe der App bleibt möglich |
| App-eigener Code, Logos, Texte | Rechte beim Herausgeber | – |

**Geprüft (2026-12-13):** Für alle 106 Komponenten des Release-Laufzeit-Klassenpfads wurde die Lizenz aus der jeweiligen POM-Datei der aufgelösten Version gelesen (`tools/verify_licenses.py`, Gradle-Cache offline, Parent-POMs berücksichtigt): 106 von 106 sind als Apache License 2.0 deklariert, keine abweichende oder fehlende Angabe. Die SBOM (`SBOM-TV-Next-5.0.0-alpha10.cdx.json`, inhaltlich gleich Alpha9) enthält diese Angaben samt Quelle; die vollständige Liste liegt als `THIRD-PARTY.md` und der Apache-2.0-Volltext als `Apache-2.0.txt` in der APK (`assets/licenses/`) und in der Beilage `LIZENZEN`. Der Volltext stammt unverändert von apache.org (SHA-256 `CFC7749B96F63BD31C3C42B5C471BF756814053E847C10F3EB003417BC523D30`). Grenze der Prüfung: gelesen wurden die POM-Angaben der Projekte; separate NOTICE-Dateien einzelner Komponenten wurden nicht gesondert ausgewertet (siehe unten).

Nur Testabhängigkeiten (JUnit EPL-1.0, Robolectric MIT, MockWebServer Apache-2.0, org.json) landen nicht in der APK.
Die APK enthält keine GPL-/AGPL-Komponenten; ein proprietäres, kostenloses Verteilen ist damit lizenzrechtlich möglich, sofern die Apache-Hinweise beiliegen (erledigt: Apache-2.0-Volltext und Komponentenliste liegen in der APK und in der Beilage `LIZENZEN`; die App nennt die Bausteine unter Einstellungen → Über HEXBOO).

### HEXBOO Linux Installer / Update
| Baustein | Lizenz | Hinweis |
|---|---|---|
| hls.js 1.7.5, mpegts.js 1.8.2 (Webplayer, lokal ausgeliefert) | Apache-2.0 | Lizenztexte liegen unter `docs/public/LICENSES/` (unverändert beigelegt) |
| Python-Pakete, FFmpeg, Certbot | werden bei der Installation aus Debian geladen, **nicht** mitgeliefert | Pflichten liegen bei Debian-Quellen; FFmpeg ist je nach Debian-Build LGPL/GPL – nur relevant, falls je ein fertiges Image/VM mit FFmpeg verteilt wird |
| Server-Code, UI | Rechte beim Herausgeber | – |

## 2. Antwort auf „kostenlos + proprietär möglich?“
Ja für die derzeitige Zusammensetzung: Es sind nur permissive Lizenzen (Apache-2.0) gebündelt; GPL/LGPL-Software wird nur über das Betriebssystem nachinstalliert, nicht verteilt. Voraussetzung: Lizenzhinweise beilegen. Nutzungsbedingungen/Haftungsausschluss für das eigene Programm muss der Herausgeber selbst festlegen. Bitte vor der Veröffentlichung gegebenenfalls juristisch prüfen lassen (z. B. Marken-/Namensrechte an „HEXBOO“, Rolle als Anbieter gegenüber Nutzern, die selbst Quellen eintragen).

## 3. Offen
- Entscheidung des Herausgebers über die Lizenz des eigenen Codes (proprietär/Open Source).
- NOTICE-Dateien: Apache-2.0 §4(d) verlangt, vorhandene NOTICE-Texte weiterzugeben. Das fertige APK wurde auf NOTICE-/LICENSE-Dateien durchsucht: einzige Fundstelle ist `okhttp3/internal/publicsuffix/NOTICE` (MPL-2.0-Daten, oben aufgenommen). Die Klassen/Binärdateien selbst wurden nicht auf eingebettete Fremdlizenzen untersucht; die Angaben stützen sich auf POMs und die genannten Dateien.
- Angaben aus Debian-Paketen sind Projektangaben, nicht gegen installierte Versionen geprüft.
