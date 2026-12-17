# HEXBOO Linux – Datenbankarchitektur und Leistung

Stand: 5.0.0-beta7 (die Messwerte stammen aus Beta4 und wurden nicht neu erhoben). Alle Messwerte stammen aus synthetischen Daten (`tools/scale_test.py`), nicht aus echten Katalogen.

## 1. Entscheidung: SQLite, kein PostgreSQL

Die Linux-Edition speichert alles in **einer SQLite-Datei** (`/var/lib/hexboo/hexboo.db`, WAL-Modus) plus einer abgeleiteten Index-Datei (`hexboo.hexboo_idx.db`, jederzeit neu erzeugbar).

**Warum kein PostgreSQL?**
- Vorgabe der Edition: einfache Installation ohne Docker und ohne zusätzlichen Datenbankdienst. Ein zweiter Dienst bedeutet zweite Zugangsdaten, zweite Sicherung, zweite Aktualisierung und mehr Ausfallstellen.
- Die frühere Windows-Version nutzte PostgreSQL **nicht für den Katalog** (der liegt auch dort in SQLite), sondern nur für die optionale Brücke zu einem externen Portal-Manager (SPM): Lesen dessen Datenbank, Importe aus dessen Playlists, Sicherung per Datenbank-Dump.
- Diese Brücke ist in der Linux-Edition bewusst **nicht enthalten** (siehe `FEATURE_MIGRATION_MATRIX.md`). Dadurch fehlt: der SPM-Import, die SPM-Linkauflösung und die PostgreSQL-Sicherung. Alle Kernfunktionen (Anmeldung, Kataloge, Live-TV, Filme, Serien, EPG, Favoriten, Wiedergabe-Sitzungen, Benutzer-/Ordnerrechte, Sicherung/Wiederherstellung) laufen ohne sie.
- Es gibt keinen Funktionsverlust, der mit SQLite nicht abbildbar wäre: Der Server ist ein einzelner Prozess mit einem Schreibpfad; Mehrfach-Schreiber über das Netz (der klassische Vorteil von PostgreSQL) werden nicht gebraucht.

## 2. Wie SQLite hier betrieben wird
| Einstellung | Wert | Zweck |
|---|---|---|
| `journal_mode` | WAL | Leser blockieren den Schreiber nicht |
| `synchronous` | NORMAL | sicher gegen Programmabsturz, schnell; nach Stromausfall ist höchstens die letzte Transaktion verloren, die Datei bleibt konsistent |
| `busy_timeout` | 30 s | gleichzeitige Schreiber warten statt zu scheitern |
| `foreign_keys` | ON | referenzielle Integrität |
| `cache_size` | 8 MB je Verbindung | (vorher 32 MB; bei bis zu 36 Verbindungen sonst bis ca. 1,1 GB Spitze). Das Betriebssystem hält den Rest im Dateicache |
| Verbindungspool | 12 + 24 Überlauf | genug für viele gleichzeitige Clients |
| `wal_autocheckpoint` | 1000 Seiten | begrenzt die WAL-Datei |
Zusätzlich: 40 gezielte Indizes (z. B. EPG `(Kanalkennung, Start)`, Katalog `(aktiv, Id absteigend)`), und **persistente Katalogindex-Tabellen** (`catalog_media_index`, `catalog_channels_index`) für Filme, Serien und Sender: Listen, Suche, Ordner und Seiten werden daraus gelesen, nicht aus den Rohtabellen.

## 3. Gemessene Leistung bei großen Katalogen
Prüfstand: **nativ auf dem Entwicklungsrechner** (Server und Test im selben Prozess, ohne Netzwerk). Das sind keine Werte für die Debian-VM (diese läuft per Software-Emulation/TCG und ist um ein Vielfaches langsamer; dort gemessene Werte sind als Emulationswerte gekennzeichnet) und keine Werte für Ihre Hardware. Sie zeigen das **Verhältnis** und die Skalierung.

| Stufe | Sender | Filme | Serien | EPG-Sender × Sendungen | DB-Größe | Indexaufbau (Filme+Serien+Sender, einmalig im Hintergrund) | RSS nach Aufbau |
|---|---|---|---|---|---|---|---|
| KLEIN | 2 000 | 20 000 | 5 000 | 1 000 × 24 | 18 MB | ca. 3 s | ca. 200 MB |
| MITTEL | 8 000 | 150 000 | 40 000 | 3 000 × 24 | 100 MB | 61 s | 217 MB |
| GROSS | 20 000 | 400 000 | 100 000 | 8 000 × 24 | 267 MB | 138 s | 453 MB (danach 235 MB) |

Das sind bis zu **520 000 Medienobjekte** plus 20 000 Sender.

Antwortzeiten (Median einer Seite, Index bereit, ein Client):
| Abfrage | MITTEL | GROSS |
|---|---|---|
| Senderliste, Seite à 100 (mit EPG „jetzt/danach“) | 31 ms | 81 ms |
| Senderliste, tiefe Seite | 26 ms | 20 ms |
| Sendersuche | 17 ms | 22 ms |
| Filmliste, Seite à 200 | 29 ms | 57 ms |
| Filmsuche | 52 ms | 42 ms |
| Serienliste / Serien-Suche | 39 / 37 ms | 41 / 37 ms |
| Gesamtsuche (Sender+Filme+Serien) | 41 ms | 66 ms |
| TV-Guide, 50 Sender | 45 ms | 222 ms (erster Aufruf 1,3 s) |
| EPG je Sender | 13 ms | 42 ms |
| EPG-Status | 10 ms | 54 ms |
| **Gesamte** Senderliste ohne Seitenbegrenzung (nur für Sonderfälle) | 0,6 s (4,5 MB) | 3,2 s (11,6 MB) |
Der erste Aufruf nach einem Katalogwechsel ist langsamer (Zwischenspeicher wird gefüllt). Solange der Index noch aufgebaut wird (nur nach Import/Neustart mit leerem Index), antwortet der Server mit einem langsameren Ersatzweg (Filmseite GROSS: 0,6 s), nie mit einem Fehler.

Gleichzeitige Nutzer (gemischte Abfragen: Sender, Filme, Serien, Guide, Suche, Status, Favoriten; 15 s je Stufe, 0 Serverfehler in allen Läufen):
| Stufe | Threads | Anfragen/s | Median | p95 | RSS |
|---|---|---|---|---|---|
| MITTEL | 8 | 28 | 214 ms | 755 ms | 287 MB |
| MITTEL | 24 | 29,5 | 605 ms | 1,9 s | 372 MB |
| GROSS (vorher) | 8 | 13 | 280 ms | 0,8 s | 547 MB |
| GROSS (vorher) | 24 | 2,8 | 833 ms | **51,6 s** | **1 232 MB** |
| GROSS (nachher) | 8 | 34 | 212 ms | 475 ms | 249 MB |
| GROSS (nachher) | 24 | 30 | 647 ms | 2,0 s | 435 MB |
Der Durchsatz ist durch den einen Python-Prozess begrenzt (ca. 30 Anfragen/s auf einem Kern). Für ein Heimnetz mit einigen gleichzeitig aktiven Geräten ist das reichlich: Eine Wiedergabe erzeugt nach dem Start nur eine Anfrage alle paar Sekunden (Heartbeat), Bild- und Videodaten laufen nicht durch diese Abfragen.

Sitzungen: 4 Wiedergabe-Sitzungen angelegt → alle 4 aktiv; nach „Beenden“ 0 aktiv; 2 ohne Beenden abgebrochene bleiben bis zur Bereinigung stehen (Herzschlag-Zeitüberschreitung bzw. `playback/cleanup-stale`), danach 0. Ressourcen (Reservierungen, Transcodierprozesse) werden mit der Sitzung freigegeben.

## 4. Was in Beta4 verbessert wurde (Befund → Maßnahme)
1. **Senderliste mit EPG**: Das Ergebnis der Senderberechnung wird je Katalogstand und Zugriffsrechten zwischengespeichert (Favoriten werden je Anfrage aufgesetzt, nie im Cache fixiert). Seite à 100 bei KLEIN: 51 → 21 ms.
2. **EPG „jetzt/danach“**: Abfrage in Blöcken zu 400 Kennungen mit zeitlicher Untergrenze (Sendungen der letzten 24 h). Vorher scheiterte die Abfrage bei mehr als ca. 16 000 Sendern auf einmal an SQLites Platzhalter-Grenze (32 766; nachgeprüft mit SQLite 3.45), und die Senderliste kam dann ohne EPG-Angaben zurück.
3. **TV-Guide**: Senderliste je Katalogstand und Benutzerfreigabe zwischengespeichert; „Sender mit Sendungen im Fenster“ 30 s zwischengespeichert. Der Guide zeigte zuvor auch Sender von Quellen, für die ein eingeschränkter Benutzer keine Berechtigung hat – behoben (Rechteprüfung ergänzt, Test vorhanden).
4. **EPG-Status / erste Abfrage nach Ablauf des Zwischenspeichers**: Abgelaufene Werte werden weiter ausgeliefert, während genau eine Berechnung im Hintergrund läuft (kein Anstau). Nach jedem EPG-Import und kurz nach dem Start wird der Wert im Hintergrund vorgewärmt. Wirkung bei GROSS und 24 Threads: Status-Median 51 s → 0,15 s.
5. **Suche und Favoriten**: Die Gesamtsuche holt nur noch die angeforderte Zahl Sender (statt alle Treffer mit EPG anzureichern), die Favoritenliste lädt nur Favoriten.
6. **Indexaufbau**: Aufbauten für Filme, Serien und Sender laufen nacheinander (vorher konnten zwei gleichzeitige Aufbauten sich in der Index-Datei blockieren: „database is locked“, der Aufbau blieb dann aus), bei Sperre automatische Wiederholung, Fehler stehen im Protokoll.
7. **Speicher**: Seitencache je Verbindung 32 → 8 MB (Spitze bei 24 gleichzeitigen Clients, GROSS: 1,2 GB → 0,44 GB).
Nicht entfernt wurde irgendeine Funktion; alle 101 automatischen Tests laufen.

## 5. Grenzen und Empfehlungen
- **Ein Prozess, ein Schreibpfad.** Das reicht für Heim- und kleine Gruppeninstallationen. Wer sehr viele gleichzeitige Abfragen erwartet, startet nicht mehr Prozesse auf derselben Datenbank, sondern verteilt Geräte auf mehrere Installationen.
- **Titelsuche** nutzt `LIKE '%text%'` auf dem Index: skaliert linear (bei 400 000 Filmen ca. 40–60 ms). Eine Volltextsuche (FTS5) wäre eine mögliche spätere Optimierung; sie wurde nicht eingebaut, weil die gemessene Zeit ausreicht.
- **Speicherbedarf**: 250–450 MB bei 500 000 Medienobjekten und 20 000 Sendern; Hosts mit weniger als 1 GB RAM sollten kleinere Kataloge nutzen.
- **Sicherung**: eine konsistente SQLite-Kopie über `hexboo backup` (siehe `BACKUP-RESTORE.md`); der Index wird nicht gesichert und nach der Wiederherstellung automatisch neu aufgebaut.
- **EPG-Aufbewahrung**: Die EPG-Tabelle wächst mit Sendern × Tagen (GROSS: 8 000 × 24 Sendungen ≈ 192 000 Zeilen). Das Vorschaufenster (Standard 3 Tage) ist einstellbar; mehr als 7 Tage vergrößern die Datenbank deutlich.
- **Wiederholbarkeit**: `python tools/scale_test.py KLEIN|MITTEL|GROSS|SEHR_GROSS [--json datei]` erzeugt synthetische Daten in einem Temp-Verzeichnis (keine echten Daten, keine Netzzugriffe) und misst obige Werte.
