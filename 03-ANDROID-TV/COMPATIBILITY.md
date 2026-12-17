# Kompatibilität – HEXBOO TV Next 5.0.0-alpha10

| Punkt | Wert |
|---|---|
| Paketname | `com.hexboo.tv.next` (dauerhaft unverändert) |
| versionCode / versionName | 10 / 5.0.0-alpha10 (steigt bei jeder Veröffentlichung) |
| Android | ab 7.0 (minSdk 24), Ziel 14 (targetSdk 34) |
| Mindest-API des Servers | `/api/v1/health` → `version` ≥ **3.0.0**, `service` = "HEXBOO CORE" |
| Server | Windows-Installation (4.2.x / 4.3.x) und künftige Linux-Edition mit derselben API |
| Serveradresse | frei wählbar (keine festen Adressen/Ports/Domains in der öffentlichen APK) |
| Verbindung | HTTPS; Klartext-HTTP für die Anmeldung gesperrt (außer Loopback). System-CAs plus vom Nutzer per Fingerabdruck bestätigte Server-CA (je Server) |
| Zertifikatsprüfung | niemals abgeschaltet; keine privaten Zertifikate in der öffentlichen APK |
| Neben alten Apps | getrennt installierbar (anderer Paketname) |

## Verhalten bei Abweichungen
- Server zu alt: Meldung mit Hinweis auf die Mindest-API; Die Prüfmeldung (Einstellungen > Server) nennt die Funktionen, die der Server noch nicht kennt (Feature-Erkennung über die API-Version).
  Ein automatisches Ausblenden einzelner Funktionen ist noch nicht umgesetzt; Fehler der Gegenstelle werden als verständliche Meldung angezeigt.
- Server neuer: kompatibel, solange bestehende Endpunkte rückwärtskompatibel bleiben (additive Änderungen).
- Anderes Serverprodukt unter der Adresse: verständliche Meldung statt Fehlerseite.

## Live-Strom beendet (ab 5.0.0-alpha10)
Live hat kein reguläres Ende. Beendet die Quelle den Live-Strom, verbindet die App sich mit demselben Link derselben Sitzung begrenzt neu (höchstens 2 Versuche ohne 60 s stabile Wiedergabe dazwischen) und endet danach kontrolliert mit Meldung statt Standbild. Es werden keine anderen Zugänge oder Quellen ausprobiert.

| Server | Verhalten (im Emulator geprüft) |
|---|---|
| Linux 5.0.0-beta8 und neuer | kurze Unterbrechung: Wiedergabe läuft weiter; Ablehnung: Meldung mit dem tatsächlichen Grund (z. B. „Stream-Link abgelaufen (HTTP 410)“, „Zugang abgelehnt (HTTP 403)“) |
| Linux 5.0.0-beta7 | kurze Unterbrechung: Wiedergabe läuft weiter; Ablehnung: kontrolliertes Ende ohne Standbild, aber nur allgemeiner Grund („Netzwerkfehler“), weil der Server keinen Status liefert |
| Windows 4.2.x / 4.3.x | nicht geprüft; erwartet wie beta7 (kein Standbild, allgemeiner Grund) |

Bei MAC-/Portal-Quellen spielt die App den Strom direkt vom Anbieter ab; dort greift dieselbe Logik mit dem HTTP-Status der Quelle. Dieser Weg ist mangels einer Testquelle mit Portal-Zugang nur durch Unit-Tests abgedeckt, nicht im Emulator geprüft.

## Sicherungen
Format `hexboo_tv_next_backup_v2` (Prüfsumme SHA-256). Ältere Einzel-Exporte (`hexboo_tv_next_settings_v1`, `hexboo_settings_v3`) werden gelesen.
Eine Sicherung aus einer neueren Format-Version wird abgelehnt, ohne etwas zu verändern.
Passwortgeschützte Sicherung: `hexboo_tv_next_backup_enc_v1` (PBKDF2-HMAC-SHA256, AES-256-GCM); enthält zusätzlich die Serverliste (Adresse, Name, CA-Fingerabdruck), nie Passwörter oder Tokens.
