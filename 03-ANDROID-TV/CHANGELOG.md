# Änderungen – HEXBOO TV Next 5.0.0-alpha10 (versionCode 10)

Fehlerbehebungen gegenüber Alpha9 (Live-TV-Ende, Absturz auf echtem Fire TV, Fehlerrückmeldung und Diagnose). Filme, Serien, Bedienung, Design und Einstellungen sind unverändert.

## Behoben
- **Live-TV blieb dauerhaft auf einem Standbild stehen, wenn die Quelle den Live-Strom beendete** (Media3 meldete „Ende“, die App reagierte bei Live nicht darauf). Live hat kein reguläres Ende: Die App verbindet sich jetzt mit demselben Link derselben Sitzung begrenzt neu – höchstens 2 Versuche ohne 60 s stabile Wiedergabe dazwischen, bei vorübergehenden Fehlern (Netz, 5xx) mit 2 s Abstand, ohne den Player neu aufzubauen. Danach oder bei einer Ablehnung (z. B. HTTP 403, 410 abgelaufener Link, Anbieterlimit) endet die Wiedergabe kontrolliert mit dem tatsächlichen Grund und „Erneut versuchen“/„Zurück“. Es werden keine anderen Zugänge oder Quellen ausprobiert. Mit ausgeschaltetem „Automatisch neu verbinden“ endet die Wiedergabe sofort mit Meldung statt Standbild.
- Manuelles Beenden und Senderwechsel verwerfen eine ausstehende Neuverbindung (keine ungewollte Wiederverbindung). Beim Senderwechsel beendet die App die alte Server-Sitzung, bevor der neue Sender bereit ist; das Ende des alten Stroms gilt dabei nicht als Abbruch (bis zum neuen Bild bleibt es wie bisher beim letzten Bild).
- Während einer solchen Neuverbindung wartet die Pufferüberwachung bis zu 20 s (der Server öffnet die Quelle neu), statt nach 12–14 s einen Fehler zu melden. Sonst bleiben alle Puffer- und Zeitwerte unverändert.
- Diagnoseprotokoll: neue Ereignisse `live_stream_ended`, `live_stream_reconnect`, `live_stream_resumed`, `live_stream_reopen_retry`, `live_stream_reopen_refused`, `live_stream_end_stop`.
- **Absturz auf echter Fire-TV-Hardware behoben:** In einer sehr schmalen Spalte (z. B. während einer Layout-Änderung) wurde die Schriftgröße des Logo-Schriftzugs negativ und die App beendete sich („lineHeight can't be negative“). Die Breite hat jetzt eine Untergrenze; bei normaler Breite ändert sich nichts. Weitere Layout-Extremwerte geprüft: keine weitere Stelle betroffen.
- **Wiedergabefehler werden an den eigenen Server gemeldet – nur zur Erfassung.** Bisher erfuhr der Server von Fehlern direkter Quellen nichts (Wiedergabegedächtnis lernte nur Erfolge). Die App meldet jetzt einmal je Sitzung Fehlerklasse, HTTP-Status und Phase (Start/Wiedergabe), ohne Adresse, Zugang oder Token – und nur an Server, die die reine Fehlererfassung anbieten (ab Linux 5.0.0-beta8). Es gibt weiterhin keinen automatischen Quellen- oder Zugangswechsel; ältere Server erhalten keine Meldung.
- Fehlermeldungen nennen jetzt den HTTP-Status (z. B. „HTTP 403: Source error“ statt nur „Source error“). Ein wiederholt beendeter Live-Strom hat die eigene Fehlerklasse `STREAM_ENDED`.
- **Diagnoseprotokoll erreicht das Admin Center:** Warnungen, Fehler und Absturzberichte werden maskiert an den eigenen Server übertragen (höchstens ein Paket je Minute, 40 Einträge je Paket, 400 je Stunde; Adressen nur Schema/Host/Port, MAC maskiert, keine Tokens/Passwörter). Mit „Diagnose-Protokoll“ aus wird nichts protokolliert und nichts übertragen. Server ohne diesen Endpunkt werden nicht weiter angefragt.


# Änderungen – HEXBOO TV Next 5.0.0-alpha9 (versionCode 9)

## Behoben
- **Absturz bei Seiten-/Kanaltasten** (Bild auf/ab, Kanal +/−) in Listen: Die App stürzte ab, weil der Seitensprung außerhalb des Compose-Frame-Takts wartete. Gefunden im Test mit dem signierten Build. Behoben.
- **Absturz auf Android 7.x (API 24/25)** möglich in der TV-Guide-Zeitumwandlung (`ThreadLocal.withInitial` erst ab API 26). Durch kompatible Variante ersetzt (Android-Lint „NewApi“).
- Der Release-Lint läuft jetzt fehlerfrei (0 Fehler); Opt-in-Hinweise für Media3 an den betroffenen Funktionen gesetzt.

## Neu
- Regressionstest für den CA-Wechsel (`ServerConnectTest`): erkennt eine geänderte CA und vertraut der neuen CA nicht automatisch.
- Erste Version mit dem dauerhaften Release-Schlüssel signiert (Alpha8 war nur ein interner Signaturtest und wurde nicht veröffentlicht). Spätere Versionen müssen mit demselben Schlüssel signiert werden, damit sie als Update über die alte installiert werden können und alle Einstellungen erhalten bleiben.

## Geprüft (Emulator, kein Fire TV)
- Signierter öffentlicher Build ohne eingebaute CA: Server-CA per Fingerabdruck bestätigt, Kopplungscode, Kataloge, Wiedergabe.
- Server-Neustart während der Wiedergabe: Meldung „Stream unterbrochen“, „Erneut versuchen“ spielt weiter ohne neue Anmeldung; keine offenen Sitzungen danach.
- Passwortgeschütztes Backup mit tatsächlich geänderten Einstellungen (Schriftgröße, Farbschema): Vorschau nennt die beiden Änderungen, Wiederherstellung stellt sie her, danach 0 Abweichungen.
# Änderungen – HEXBOO TV Next 5.0.0-alpha7 (versionCode 7, nicht einzeln veröffentlicht)

## Neu
- **Mehrere Serverprofile mit getrennten Sitzungen**: Jeder Server behält seine eigene, verschlüsselt gespeicherte Anmeldung. „Server wechseln“ zeigt die bekannten Server (Fortsetzen ohne erneute Anmeldung, getrennt abmelden/vergessen). Eine Abmeldung oder ein abgelaufenes Token betrifft nur diesen Server.
- **Zertifikatswechsel auf eine andere CA**: Ändert sich die CA eines bekannten Servers (z. B. Neuinstallation), erscheint eine deutliche Warnung mit altem und neuem Fingerabdruck. Erst nach deiner Bestätigung wird die neue CA vertraut; die gespeicherte Sitzung dieses Servers wird verworfen und die alte CA entfernt, wenn kein anderer Server sie nutzt. Bis dahin werden keine Zugangsdaten gesendet. Eine verständliche Meldung statt technischer Fehlertexte erscheint, solange das Zertifikat nicht akzeptiert wird.
- **Passwortgeschütztes Backup** (Einstellungen > Backup): AES-256-GCM mit PBKDF2-HMAC-SHA256 (150 000 Runden), enthält Einstellungen und die Serverliste (nur Adresse, Name, CA-Fingerabdruck), nie Passwörter oder Tokens. Falsches Passwort oder veränderte Datei ändert nichts. Nach dem Wiederherstellen Fingerabdruck der Server erneut bestätigen.
- Die Backup-Optionen mit Passwort stehen ganz oben im Backup-Bereich.

## Geprüft (Emulator, kein Fire TV)
- Anmeldung mit Passwort über den Kopplungsbildschirm, Wechsel zwischen Sitzungen, CA-Wechsel-Warnung, verschlüsseltes Backup (erstellen, falsches Passwort, entschlüsseln, wiederherstellen).

# Änderungen – HEXBOO TV Next 5.0.0-alpha6 (versionCode 6)

## Neu
- **Sichere Server-Kopplung** für jeden HEXBOO-Linux-Server: Adresse/IP/Domain/Port frei wählbar, Prüfung der Server-Identität, CA-Fingerabdruck wird angezeigt und muss von dir bestätigt werden (kein Abschalten der TLS-Prüfung), danach Kopplung per einmaligem, zeitlich begrenztem Code oder Anmeldung mit Passwort. Zugangsdaten werden erst nach erfolgreicher Verifizierung gesendet. Mehrere Serverprofile werden gemerkt. Ändert sich Adresse oder Zertifikat des Servers (gleiche CA), bleibt die Verbindung bestehen; eine andere CA verlangt eine neue Bestätigung.
- Server-Prüfung und Wiedergabe nutzen dieselbe Vertrauensbasis (Bilder, Streams, API).

## Behoben
- Suche: eine durch neue Eingabe abgebrochene Anfrage zeigte „StandaloneCoroutine was cancelled“.
- TV-Guide: an Tagen ohne Sendungen (z. B. „Morgen“ ohne EPG) stand die rote Jetzt-Linie irreführend im leeren Raster; die Zeitachse beginnt jetzt am gewählten Tag.
# 5.0.0-alpha5 (versionCode 5)

## Neu
- **EPG komplett**: aktuelle und nächste Sendung, Fortschrittsbalken, Restzeit, Start/Ende, Beschreibung. In Kacheln, Listen, Player-Senderliste, Info-Overlay und TV-Guide. Zeitzonen und Sommerzeit korrekt, Auto-Aktualisierung (alle 90 s), kein veralteter Eintrag nach Senderwechsel. EPG-Daten kommen ausschließlich vom HEXBOO-Server.
- **Backup und Wiederherstellung (offline)**: Vollsicherung oder nach Bereichen (Layouts, Player, Fernbedienung, EPG, Darstellung, lokale Daten), Vorschau der Änderungen vor dem Zurückspielen, automatische Sicherung vor jedem Update und vor jeder Wiederherstellung, mehrere Versionen, Prüfsumme. Beschädigte oder zu neue Sicherungen ändern nichts. Passwörter, Token und Zugangsdaten werden nie gesichert.
- **Update ohne Datenverlust**: Einstellungen, Profile, Layouts, Tastenbelegungen und Favoriten bleiben beim Überinstallieren erhalten. Neue Einstellungen erhalten Standardwerte, bestehende werden nicht überschrieben.
- **Playback-Gedächtnis**: Quellenmenü im Player; ein Bild muss tatsächlich laufen, bevor eine Quelle als erfolgreich gilt; ältere Erfahrungswerte zählen weniger. Kein automatischer Quellen- oder MAC-Wechsel.
- **Entwurfssystem** in Einstellungen und Studios (Speichern / Übernehmen / Abbrechen / Rückgängig / Wiederholen), Studio-Entwürfe gehen beim Verlassen nicht verloren.
- **Serverprüfung**: „Verbindung und Kompatibilität prüfen“ mit verständlichen Meldungen.
- **Öffentliche Variante**: keine voreingestellte Serveradresse, keine mitgelieferten privaten Zertifikate. Server-CA bei Bedarf auf dem Gerät installieren (Benutzer-CAs werden akzeptiert).

## Behoben
- MENÜ-Taste in der Hauptnavigation öffnet die Ordnerauswahl.
- Profilimport ist gesperrt, solange ein ungespeicherter Entwurf offen ist.

## Hinweise
- Die Zertifikatsprüfung ist nie abgeschaltet.
- Alpha-Stand: Abnahme auf echtem Fire TV steht aus.

