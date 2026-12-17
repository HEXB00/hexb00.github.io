# HEXBOO Server – API-Vertrag

**Server 5.0.0-beta7 · API-Version 3.1.0 · kleinste unterstuetzte Client-API 3.0.0**

Dieses Dokument ist die verbindliche technische Grundlage fuer Apps. Es wird mit `tools/gen_api_contract.py` aus der tatsaechlichen Implementierung erzeugt (Routen, Parameter, Modelle) und enthaelt nur synthetische Beispiele. Bestehende Endpunkte bleiben abwaertskompatibel; Erweiterungen sind additiv (neue optionale Felder/Parameter). Ein Client muss unbekannte Felder ignorieren. Inkompatible Aenderungen erhoehen die Hauptversion der API und werden im Changelog begruendet.

## 1. Server finden und koppeln (HTTPS)

- Der Server spricht ausschliesslich HTTPS (Standardport 8443). Jede Installation hat eine eigene Zertifizierungsstelle (CA). Eine App darf die TLS-Pruefung nie abschalten: Sie vertraut dem CA-Zertifikat, dessen SHA-256-Fingerabdruck sie beim Koppeln verglichen hat.
- `GET /api/v1/server/identity` (ohne Anmeldung): Server- und API-Version, Komponentenversionen, `ca_fingerprint_sha256`, `pairing`.
- `GET /api/v1/tls/ca.crt` (ohne Anmeldung): oeffentliches CA-Zertifikat (PEM). Nie der private Schluessel. Der Fingerabdruck ist am Server mit `sudo hexboo cert` bzw. im Admin Center ablesbar. `server/identity` liefert zusaetzlich `server_id` (stabil je Installation und Datensatz) und `tls.fingerprint_sha256` (gleicher Wert wie `ca_fingerprint_sha256`). Ein Kopplungscode ist 600 Sekunden gueltig (`expires_in`), Abfrageintervall `interval` Sekunden.
- Kopplung eines Geraets ohne Passworteingabe am Geraet: `POST /api/v1/pair/start` (`device_id` 4–128 Zeichen, `device_name`, `client_type`) liefert `code`, `poll_secret`, `ca_fingerprint_sha256`. Der Administrator genehmigt den Code im Admin Center (`POST /api/v1/admin/pairings/approve`). Das Geraet fragt `POST /api/v1/pair/poll` (`code`, `poll_secret`) ab: `{"status":"waiting"}` bis zur Genehmigung, danach `{"status":"approved","token":...,"expires_at":...,"username":...,"profile_id":...}`. Zu viele Kopplungsversuche ergeben 429, ein ungueltiger Code 404.

Antwort `pair/start` (Beispiel, Geheimnis ersetzt):
```json
{
 "code": "SNFX-H86Q",
 "poll_secret": "<geheim>",
 "expires_in": 600,
 "interval": 3,
 "ca_fingerprint_sha256": null
}
```
Antwort `pair/poll` vor der Genehmigung:
```json
{"status": "waiting"}
```
Antwort `server/identity`:
```json
{
 "service": "HEXBOO",
 "server_id": "hx-3a29c87a70dc4326",
 "name": "HEXBOO",
 "version": "5.0.0-beta7",
 "api_version": "3.1.0",
 "min_client_api": "3.0.0",
 "components": {
  "server": "5.0.0-beta7",
  "api": "3.1.0",
  "admin_center": "5.0.0-beta7",
  "webplayer": "5.0.0-beta7",
  "installer": "5.0.0-beta7"
 },
 "ca_fingerprint_sha256": null,
 "tls": {
  "fingerprint_sha256": null
 },
 "pairing": true
}
```

## 2. Anmeldung und Sitzungen

- `POST /api/v1/auth/login` mit `{username, password, device_id, device_name, client_type}` liefert ein Bearer-Token (`access_token`, `expires_in` in Sekunden). Weitere Aufrufe senden `Authorization: Bearer <token>`.
- `POST /api/v1/auth/refresh` (Bearer-Token im Kopf) erneuert ein nicht widerrufenes Token, auch bis 7 Tage nach Ablauf. Das alte Token wird dabei widerrufen; das neue muss gespeichert werden.
- `POST /api/v1/auth/logout` widerruft das aktuelle Token. Der Administrator kann Geraete im Admin Center widerrufen (dann 401 mit Hinweis auf neue Anmeldung).
- Jedes Token gehoert zu genau einem Benutzer und Geraet (`device_id`). Ein Benutzer sieht nur Anbieter, fuer die er freigegeben ist. Es gibt keine Selbstregistrierung (`/api/v1/auth/register` existiert nicht); Benutzer legt der Administrator an.
- Die App hat keine eigene Zugangsverwaltung: Zugangsdaten, MACs und Anbieterlimits liegen nur auf dem Server. Eine Ablehnung wegen Kapazitaet oder Sperre wird nicht durch andere Zugangsidentitaeten umgangen.

Antwort `auth/login`:
```json
{
 "access_token": "<token>",
 "token_type": "bearer",
 "expires_in": 2592000,
 "operation_mode": "HYBRID_PARALLEL",
 "user": {
  "id": 2,
  "username": "beispielnutzer",
  "is_admin": false
 },
 "active_profile": {
  "id": 2,
  "name": "Standard"
 }
}
```

## 3. Allgemeine Regeln

- **Fehler:** JSON `{"detail": "...", "code": "NOT_FOUND", "message": "...", "retryable": false}`. `detail` (Text, deutsch) ist unveraendert geblieben; `code`, `message` und `retryable` sind additiv ab Beta4. `code` ist maschinenlesbar: allgemein `BAD_REQUEST`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `VALIDATION_ERROR` (422, `detail` ist dann eine Liste mit `loc`, `msg`, `type`), `RATE_LIMITED`, `UNAVAILABLE`, `SERVER_ERROR`; bei Wiedergabe-Reservierung zusaetzlich (auch im Kopf `X-Hexboo-Error-Code`, HTTP 503): `PROVIDER_LIMIT_REACHED` und `MAC_BUSY` (Kapazitaet erreicht – spaeter erneut mit derselben Identitaet), `SOURCES_TEMP_UNAVAILABLE` (Quelle momentan nicht verfuegbar), `DEVICE_NOT_ASSIGNED` und `NO_AUTHORIZED_MAC` (kein Zugang fuer dieses Konto freigegeben), `UNVERIFIED_ACCESS_NEEDS_CHECK` (Zugang noch nicht geprueft), `REQUESTED_VARIANT_UNAVAILABLE` (gewuenschte Qualitaet nicht verfuegbar), `SESSION_EXPIRED` (Sitzung abgelaufen), `SOURCE_EXISTS` (409, je Portal-Adresse nur eine aktive Quelle). `retryable` ist nur bei vorlaeufigen Zustaenden wahr. **Eine App darf nach einer Ablehnung nie automatisch mit einer anderen Zugangsidentitaet erneut versuchen.** Jede Antwort traegt `X-Correlation-Id` zur Fehlersuche.
- **Sprache der Meldungen:** Standard deutsch. Mit dem Kopf `X-Hexboo-Lang: en` (oder `Accept-Language: en`) liefert der Server `detail` und `message` auf Englisch; `code` bleibt immer gleich. Die API-Version 3.1.0 enthaelt nur additive Aenderungen gegenueber 3.0.0 (neue Felder `code`, `message`, `retryable`, `server_id`, `tls`, `features`, optional `epg_now.description`).
- **Staffeln in Serienlisten:** `seasons` ist eine Liste von Objekten der Form `{"season_number": 1, "episodes": 2}` (`episodes` = Anzahl der Folgen); `seasons_count` ist die Zahl der Staffeln. Der Inhalt stammt aus dem Katalogabgleich der Quelle und wird nicht strikt typisiert: Clients sollen die Liste tolerant lesen (Objekt, Zahl oder Text) und sich fuer die Folgen auf `/api/v1/series/{id}/episodes` stuetzen. Bei noch nicht geladenen Serien kann `seasons` leer sein (`seasons_count` 0).
- **Wiedergabe ueber den Server (Quellen ohne MAC: Direktlink, M3U, Xtream):** `playback/reserve` und `vod/reserve` liefern dort `stalker_grant: null` (und `mac_masked: "Direct-HTTP"`, `mac_slot_id: null`) sowie `browser_notice` mit dem Hinweis auf den richtigen Weg: `POST /api/v1/web/play` (`media_type` live|vod|episode) liefert `play_url` (`/api/v1/web/stream/{session_id}`); damit gehen nie Quelladressen an die App. `GET /api/v1/stream/{channel|movie|episode}/{id}?st=...` ist der signierte Stream-Pfad des Stalker-/Browser-Weges und **kein** Weg fuer Apps (relative HLS-Segmente, kein HLS-Content-Type). Plaetze: `slot_usage` (z. B. `2/2`) zaehlt alle aktiven Sitzungen der Quelle bzw. des Zugangs innerhalb des Zeitlimits (180 s ohne Heartbeat). `web/play` mit `keep_session_id` behaelt die alte Sitzung bewusst, damit ein fehlgeschlagener Wechsel zurueckgerollt werden kann (kurzzeitig zwei Sitzungen); **der Client beendet die alte Sitzung nach erfolgreichem Start mit `playback/stop`**, `playback/stop` gibt den Platz sofort frei.
- **Statuscodes:** 200 ok · 400 ungueltige Anfrage · 401 keine/ungueltige Anmeldung · 403 keine Berechtigung · 404 nicht gefunden (auch fremde Profile/Objekte) · 409 Konflikt · 422 Parameterfehler · 429 zu viele Versuche/Kapazitaet · 503 Quelle momentan nicht verfuegbar.
- **Pagination:** `limit` und `offset` (Listen: Filme/Serien max. 500 je Seite, Standard 200; Senderliste max. 1000; Guide Standard 50). Die Gesamtzahl steht im Antwortkopf `X-Total-Count`. Ohne `limit` liefert `/api/v1/channels` alle Sender (nur fuer kleine Bestaende sinnvoll; Apps sollen seitenweise abrufen).
- **Stabile IDs:** Sender-IDs (`id`, Text, z. B. `ch000001`) bleiben ueber Updates, Backups und Wiederherstellung stabil. Film- und Serien-IDs sind ganze Zahlen und bleiben stabil, solange der Eintrag besteht. Zeitangaben sind UTC (`...Z`, zusaetzlich Epochensekunden `*_ts`).
- **Gleiche Daten fuer alle Clients:** Webplayer und App erhalten Sender, Programm und Katalog aus denselben Abfragen.
- **Stream-Abruf:** Wiedergabe immer ueber den Server (`/api/v1/stream/...`, `/api/v1/web/play`). Die App erhaelt nie Anbieterzugangsdaten.

## 4. EPG (ausschliesslich serverseitig)

Der Server importiert XMLTV aus konfigurierbaren Quellen (Prioritaet, Zeitzone/Sommerzeit, automatische Aktualisierung, Senderzuordnung) und speichert die Daten. Clients rufen nur diese zentral aufbereiteten Daten ab; es gibt keine EPG-Abfrage bei jedem Senderwechsel und keinen externen Abruf durch die App.

- `GET /api/v1/channels` enthaelt je Sender `epg_now` und `epg_next` (Titel, `start_utc`, `end_utc`, `start_ts`, `end_ts`, `progress_pct`, `remaining_minutes`) fuer das Fenster der naechsten 8 Stunden; ohne Daten sind beide `null` (kein Fehler). Mit `epg_description=true` (optional, Standard aus) enthalten sie zusaetzlich `description` (auf 300 Zeichen gekuerzt). Zeiten sind UTC im Format `YYYY-MM-DDTHH:MM:SSZ`; `*_ts` sind Epochensekunden. `progress_pct` und `remaining_minutes` gelten zum Abrufzeitpunkt – Apps rechnen mit ihrer Uhr aus `start_ts`/`end_ts` weiter.
- `GET /api/v1/epg?channel_id=<Sender-ID>&hours=24&include_past=false` liefert die Sendungen eines Senders. Benutzer mit eingeschraenkten Quellen erhalten fuer Sender, die sie nicht sehen duerfen, eine leere Liste (wie in Senderliste und Guide).
- `GET /api/v1/epg/guide?category=&channel_ids=a,b&q=&start_iso=&day_offset=0&hours=6&limit=50&offset=0` liefert den TV-Guide (Zeitachse) fuer eine Seite von Sendern.
- `GET /api/v1/epg/status` zeigt Stand (Sender mit EPG, letzte Aktualisierung, Abdeckung). Das Ergebnis wird serverseitig 15 Sekunden zwischengespeichert.

**Senderliste** – `GET /api/v1/channels` → 200 · Kopf `X-Total-Count: 2`
```json
[
 {
  "id": "ch000001",
  "name": "Beispielsender 1",
  "normalized_name": "beispielsender 1",
  "epg_id": "epg000001",
  "category": "Beispielgruppe",
  "logo_url": null,
  "channel_number": 1,
  "sources_count": 1,
  "primary_provider": "Beispielquelle",
  "is_favorite": false,
  "country_code": "DE",
  "is_german": true,
  "portal_category_id": null,
  "available_qualities": [
   "HD"
  ],
  "providers_list": [
   "Beispielquelle"
  ],
  "quality_verified": false,
  "source_id": null,
  "logical_key": "ch000001",
  "epg_now": {
   "title": "Beispielsendung 2",
   "start_utc": "2026-12-13T21:12:23Z",
   "end_utc": "2026-12-13T22:12:23Z",
   "start_ts": 1797196343,
   "end_ts": 1797199943,
   "progress_pct": 0,
   "remaining_minutes": 59
  },
  "epg_next": {
   "title": "Beispielsendung 3",
   "start_utc": "2026-12-13T22:12:23Z",
   "end_utc": "2026-12-13T23:12:23Z",
   "start_ts": 1797199943,
   "end_ts": 1797203543,
   "progress_pct": 0,
   "remaining_minutes": 0
  }
 }
]
```

**Filmliste** – `GET /api/v1/vod/items` → 200 · Kopf `X-Total-Count: 1`
```json
[
 {
  "id": 1,
  "provider_id": 1,
  "provider_name": "Beispielquelle",
  "category_id": 1,
  "category_title": "Beispielfilme",
  "external_id": "m1",
  "title": "Beispielfilm",
  "original_title": null,
  "description": null,
  "poster_url": null,
  "year": "2020",
  "release_date": "2020",
  "rating": "7.5",
  "genres": "Drama",
  "quality": "HD",
  "available_qualities": [
   "HD"
  ],
  "providers_list": [
   "Beispielquelle"
  ],
  "sources_count": 1,
  "linked_group_id": null,
  "is_german": false,
  "is_favorite": false,
  "resume_position_ms": 0,
  "watch_status": "unwatched",
  "last_watched_at": "",
  "created_at_iso": "2026-12-13 21:12:23.974547",
  "duration_minutes": 95
 }
]
```

**Serienliste** – `GET /api/v1/series/items` → 200 · Kopf `X-Total-Count: 1`
```json
[
 {
  "id": 1,
  "provider_id": 1,
  "provider_name": "Beispielquelle",
  "category_id": 1,
  "category_title": "Beispielserien",
  "external_id": "se1",
  "title": "Beispielserie",
  "original_title": null,
  "description": null,
  "poster_url": null,
  "year": "2021",
  "release_date": "2021",
  "rating": null,
  "genres": null,
  "quality": "HD",
  "available_qualities": [
   "HD"
  ],
  "providers_list": [
   "Beispielquelle"
  ],
  "sources_count": 1,
  "linked_group_id": null,
  "is_german": false,
  "is_favorite": false,
  "resume_position_ms": 0,
  "watch_status": "unwatched",
  "last_watched_at": "",
  "created_at_iso": "2026-12-13 21:12:23.975747",
  "seasons": [],
  "seasons_count": 0,
  "episode_count": 0,
  "episodes_loaded": false,
  "latest_episode_at_iso": "2026-12-13 21:12:23.975747"
 }
]
```

**Sendungen eines Senders** – `GET /api/v1/epg` → 200
```json
[
 {
  "epg_channel_id": "epg000001",
  "title": "Beispielsendung 1",
  "subtitle": null,
  "description": null,
  "category": null,
  "age_rating": null,
  "icon_url": null,
  "episode_info": null,
  "start_utc": "2026-12-13T20:12:23.956257",
  "end_utc": "2026-12-13T21:12:23.956257",
  "start_ts": 1797192743,
  "end_ts": 1797196343,
  "duration_minutes": 60,
  "is_now": false,
  "progress_pct": 100,
  "remaining_minutes": 0
 }
]
```

**TV-Guide** – `GET /api/v1/epg/guide` → 200
```json
{
 "window_start_utc": "2026-12-13T20:42:24Z",
 "window_end_utc": "2026-12-13T23:42:24Z",
 "server_now_utc": "2026-12-13T21:12:24Z",
 "total_channels": 2,
 "channels": [
  {
   "channel_id": "ch000001",
   "name": "Beispielsender 1",
   "channel_name": "Beispielsender 1",
   "channel_number": 1,
   "category": "Beispielgruppe",
   "logo_url": null,
   "epg_id": "epg000001",
   "now": {
    "id": 2,
    "title": "Beispielsendung 2",
    "subtitle": null,
    "description": null,
    "category": null,
    "age_rating": null,
    "icon_url": null,
    "episode_info": null,
    "start_utc": "2026-12-13T21:12:23Z",
    "end_utc": "2026-12-13T22:12:23Z",
    "start_ts": 1797196343,
    "end_ts": 1797199943,
    "duration_minutes": 60,
    "is_now": true,
    "is_live": true,
    "progress_percent": 0,
    "progress_pct": 0,
    "remaining_minutes": 59
   },
   "now_program": {
    "id": 2,
    "title": "Beispielsendung 2",
    "subtitle": null,
    "description": null,
    "category": null,
    "age_rating": null,
    "icon_url": null,
    "episode_info": null,
    "start_utc": "2026-12-13T21:12:23Z",
    "end_utc": "2026-12-13T22:12:23Z",
    "start_ts": 1797196343,
    "end_ts": 1797199943,
    "duration_minutes": 60,
    "is_now": true,
    "is_live": true,
    "progress_percent": 0,
    "progress_pct": 0,
    "remaining_minutes": 59
   },
   "next": {
    "id": 3,
    "title": "Beispielsendung 3",
    "subtitle": null,
    "description": null,
    "category": null,
    "age_rating": null,
    "icon_url": null,
    "episode_info": null,
    "start_utc": "2026-12-13T22:12:23Z",
    "end_utc": "2026-12-13T23:12:23Z",
    "start_ts": 1797199943,
    "end_ts": 1797203543,
    "duration_minutes": 60,
    "is_now": false,
    "is_live": false,
    "progress_percent": 0,
    "progress_pct": 0,
    "remaining_minutes": 0
   },
   "next_program": {
    "id": 3,
    "title": "Beispielsendung 3",
    "subtitle": null,
    "description": null,
    "category": null,
    "age_rating": null,
    "icon_url": null,
    "episode_info": null,
    "start_utc": "2026-12-13T22:12:23Z",
    "end_utc": "2026-12-13T23:12:23Z",
    "start_ts": 1797199943,
    "end_ts": 1797203543,
    "duration_minutes": 60,
    "is_now": false,
    "is_live": false,
    "progress_percent": 0,
    "progress_pct": 0,
    "remaining_minutes": 0
   },
   "programs": [
    {
     "id": 1,
     "title": "Beispielsendung 1",
     "subtitle": null,
     "description": null,
     "category": null,
     "age_rating": null,
     "icon_url": null,
     "episode_info": null,
     "start_utc": "2026-12-13T20:12:23Z",
     "end_utc": "2026-12-13T21:12:23Z",
     "start_ts": 1797192743,
     "end_ts": 1797196343,
     "duration_minutes": 60,
     "is_now": false,
     "is_live": false,
     "progress_percent": 100,
     "progress_pct": 100,
     "remaining_minutes": 0
    }
   ]
  }
 ]
}
```

**EPG-Status** – `GET /api/v1/epg/status` → 200
```json
{
 "epg_api_version": 1,
 "server_now_utc": "2026-12-13T21:12:24Z",
 "live_channels": 2,
 "channels_with_epg": 2,
 "coverage_pct": 100.0,
 "upcoming_programs": 4,
 "last_update_utc": null,
 "next_update_utc": null
}
```

**Serverstatus** – `GET /api/v1/server/status` → 200
```json
{
 "status": "online",
 "version": "3.1.0",
 "release_version": "5.0.0-beta7",
 "build_id": "linux-5.0.0-beta7",
 "operation_mode": "HYBRID_PARALLEL",
 "default_execution_target": "SERVER_WORKER",
 "catalog_version": 1,
 "catalog_last_synced_at": null,
 "total_channels": 2,
 "total_providers": 1,
 "total_macs": 0,
 "active_sessions": 0,
 "recorded_failures": 0,
 "timestamp": "2026-12-13T21:12:24.361142"
}
```

**Profile** – `GET /api/v1/profiles` → 200
```json
[
 {
  "id": 2,
  "name": "Standard",
  "parental_pin_enabled": false
 }
]
```

**Filmkategorien** – `GET /api/v1/vod/categories` → 200
```json
[
 {
  "id": 1,
  "provider_id": 1,
  "provider_name": "Beispielquelle",
  "external_id": "v1",
  "title": "Beispielfilme",
  "is_german": false,
  "item_count": 1,
  "is_empty": false,
  "logical_folder_key": "vod:standalone:1:1",
  "logical_folder_name": "Beispielquelle / Beispielfilme",
  "folder_status": "STANDALONE",
  "mapped_category_ids": [
   1
  ]
 }
]
```

**Ordner** – `GET /api/v1/catalog/folders` → 200
```json
{
 "shared_folders": [],
 "provider_folders": [],
 "channel_folder_map": {}
}
```

**Favoriten** – `GET /api/v1/favorites` → 200
```json
[]
```

**Suche** – `GET /api/v1/search` → 200
```json
{
 "live": [
  {
   "id": "ch000001",
   "name": "Beispielsender 1",
   "normalized_name": "beispielsender 1",
   "epg_id": "epg000001",
   "category": "Beispielgruppe",
   "logo_url": null,
   "channel_number": 1,
   "sources_count": 1,
   "primary_provider": "Beispielquelle",
   "is_favorite": false,
   "country_code": "DE",
   "is_german": true,
   "portal_category_id": null,
   "available_qualities": [
    "HD"
   ],
   "providers_list": [
    "Beispielquelle"
   ],
   "quality_verified": false,
   "source_id": null,
   "logical_key": "ch000001",
   "epg_now": {
    "title": "Beispielsendung 2",
    "start_utc": "2026-12-13T21:12:23Z",
    "end_utc": "2026-12-13T22:12:23Z",
    "start_ts": 1797196343,
    "end_ts": 1797199943,
    "progress_pct": 0,
    "remaining_minutes": 59
   },
   "epg_next": {
    "title": "Beispielsendung 3",
    "start_utc": "2026-12-13T22:12:23Z",
    "end_utc": "2026-12-13T23:12:23Z",
    "start_ts": 1797199943,
    "end_ts": 1797203543,
    "progress_pct": 0,
    "remaining_minutes": 0
   }
  }
 ],
 "vod": [
  {
   "id": 1,
   "provider_id": 1,
   "provider_name": "Beispielquelle",
   "category_id": 1,
   "category_title": "Beispielfilme",
   "external_id": "m1",
   "title": "Beispielfilm",
   "original_title": null,
   "description": null,
   "poster_url": null,
   "year": "2020",
   "release_date": "2020",
   "rating": "7.5",
   "genres": "Drama",
   "quality": "HD",
   "available_qualities": [
    "HD"
   ],
   "providers_list": [
    "Beispielquelle"
   ],
   "sources_count": 1,
   "linked_group_id": null,
   "is_german": false,
   "is_favorite": false,
   "resume_position_ms": 0,
   "watch_status": "unwatched",
   "last_watched_at": "",
   "created_at_iso": "2026-12-13 21:12:23.974547",
   "duration_minutes": 95
  }
 ],
 "series": [
  {
   "id": 1,
   "provider_id": 1,
   "provider_name": "Beispielquelle",
   "category_id": 1,
   "category_title": "Beispielserien",
   "external_id": "se1",
   "title": "Beispielserie",
   "original_title": null,
   "description": null,
   "poster_url": null,
   "year": "2021",
   "release_date": "2021",
   "rating": null,
   "genres": null,
   "quality": "HD",
   "available_qualities": [
    "HD"
   ],
   "providers_list": [
    "Beispielquelle"
   ],
   "sources_count": 1,
   "linked_group_id": null,
   "is_german": false,
   "is_favorite": false,
   "resume_position_ms": 0,
   "watch_status": "unwatched",
   "last_watched_at": "",
   "created_at_iso": "2026-12-13 21:12:23.975747",
   "seasons": [],
   "seasons_count": 0,
   "episode_count": 0,
   "episodes_loaded": false,
   "latest_episode_at_iso": "2026-12-13 21:12:23.975747"
  }
 ]
}
```

**Bereitschaft** – `GET /api/v1/client/readiness` → 200
```json
{
 "status": "ok",
 "server_online": true,
 "tls": true,
 "authenticated": true,
 "username": "beispielnutzer",
 "user_id": 2,
 "device_id": "beispielgeraet-0001",
 "device_registered": false,
 "is_authorized_agent": true,
 "token_valid": true,
 "token_expires_at": "2027-01-12T21:12:23.945156",
 "agent_status": "NOT_REGISTERED",
 "agent_ready": false,
 "heartbeat_age_seconds": null,
 "catalog_channels": 2,
 "catalog_vod": 1,
 "catalog_series": 1,
 "assigned_providers": 1
}
```

**Benutzer-Anbieter** – `GET /api/v1/user/providers` → 200
```json
[
 {
  "id": 1,
  "name": "Beispielquelle",
  "priority": 10
 }
]
```

Fehlerbeispiele:
```
GET /api/v1/channels (ohne Token)       -> 401 {"detail": "Anmeldung erforderlich", "code": "UNAUTHORIZED", "message": "Anmeldung erforderlich", "retryable": false}
GET /api/v1/vod/items/999999            -> 404 {"detail": "Film nicht gefunden", "code": "NOT_FOUND", "message": "Film nicht gefunden", "retryable": false}
GET /api/v1/vod/items?limit=abc         -> 422 (detail = Liste mit loc/msg/type)
```

Antwort `/api/v1/health` (ohne Anmeldung, nur fuer Erreichbarkeitspruefungen):
```json
{
 "status": "online",
 "service": "HEXBOO CORE",
 "version": "3.1.0",
 "release_version": "5.0.0-beta7",
 "tls": true,
 "requires_auth": true,
 "features": [
  "pairing",
  "server_identity",
  "epg",
  "epg_guide",
  "epg_status",
  "epg_description_opt_in",
  "variants",
  "playback_memory",
  "structured_errors",
  "pagination_total_header",
  "playback_failure_report_only",
  "client_logs"
 ]
}
```

## 5. Endpunkte mit Parametern

Zugriff: **frei** = ohne Anmeldung, **Anmeldung** = Bearer-Token, **Admin** = Administratorrechte (nicht fuer Apps gedacht; die Verwaltungsrouten unter `/api/v1/admin/` stehen hier nicht).

- **POST `/api/v1/auth/login`** [frei] – Body `LoginRequest`: `username`* (string), `password`* (string), `device_id` (string), `device_name` (string), `client_type` (string)
- **POST `/api/v1/auth/logout`** [Anmeldung]
- **POST `/api/v1/auth/refresh`** [Anmeldung]
- **POST `/api/v1/auth/session-cookie`** [Anmeldung]
- **GET `/api/v1/catalog/folders`** [Anmeldung]
- **GET `/api/v1/catalog/series/{series_id}/episodes-unified`** [Anmeldung] – Parameter: `series_id`* (integer)
- **GET `/api/v1/catalog/sources/{media_type}/{media_id}`** [Anmeldung] – Parameter: `media_type`* (string), `media_id`* (string), `client_platform` (string|null)
- **POST `/api/v1/catalog/sync`** [Admin] – Body `CatalogSyncRequest`: `provider_name`* (string), `device_id` (string), `mac_id` (integer|null), `categories` ([PortalCategoryInput]), `channels` ([CatalogChannelInput]), `mark_missing_inactive` (boolean)
- **GET `/api/v1/catalog/unified/channels`** [Anmeldung] – Parameter: `q` (string|null), `language` (string|null), `limit` (integer, Standard 100), `offset` (integer, Standard 0)
- **GET `/api/v1/categories`** [Anmeldung] – Parameter: `country` (string|null)
- **GET `/api/v1/channels`** [Anmeldung] – Parameter: `category` (string|null), `folder_key` (string|null), `q` (string|null), `country` (string|null), `language` (string|null), `provider_id` (integer|null), `favorites_only` (boolean, Standard false), `only_favorites` (boolean, Standard false), `quality` (string|null), `min_quality` (string|null), `max_quality` (string|null), `verified_only` (boolean, Standard false), `has_epg` (boolean, Standard false), `sort_by` (string|null), `limit` (integer|null), `offset` (integer, Standard 0), `group_duplicates` (boolean, Standard true), `epg_description` (boolean, Standard false) – Antwort `[ChannelOut]`
- **POST `/api/v1/channels/custom-priority`** [Admin] – Parameter: `channel_id`* (string) – Body `[integer]`: -
- **POST `/api/v1/channels/link`** [Admin] – Parameter: `source_channel_id`* (string), `target_channel_id`* (string)
- **GET `/api/v1/channels/{channel_id}/sources`** [Anmeldung] – Parameter: `channel_id`* (string) – Antwort `[ChannelSourceOut]`
- **GET `/api/v1/channels/{channel_id}/variants`** [Anmeldung] – Parameter: `channel_id`* (string)
- **POST `/api/v1/client/agent/heartbeat`** [Anmeldung] – Parameter: `device_name` (string|null), `status` (string, Standard "IDLE"), `app_version` (string|null), `auth_status` (string|null), `last_error` (string|null)
- **POST `/api/v1/client/catalog-jobs/claim`** [Admin]
- **POST `/api/v1/client/catalog-jobs/{job_id}/complete`** [Admin] – Parameter: `job_id`* (integer) – Body `CatalogJobCompleteRequest`: `status`* (string), `sync_stage` (string|null), `categories` ([PortalCategoryInput]), `channels` ([CatalogChannelInput]), `vod_categories` ([VodCategoryInput]), `vod_items` ([VodItemInput]), `series_categories` ([SeriesCategoryInput]), `series_items` ([SeriesItemInput]), `series_episodes` ([SeriesEpisodeInput]), `category_stats` ([object]), `m3u_content` (string|null), `error_message` (string|null), `rate_limited` (boolean), `expires_at_str` (string|null), `connection_limit` (integer|null)
- **POST `/api/v1/client/catalog-jobs/{job_id}/progress`** [Admin] – Parameter: `job_id`* (integer) – Body `CatalogJobProgressRequest`: `progress_text`* (string)
- **POST `/api/v1/client/logs`** [Anmeldung] – Body `ClientLogBatchIn`: `device_id` (string|null), `app_version` (string|null), `auth_status` (string|null), `events` ([ClientLogEventIn])
- **GET `/api/v1/client/readiness`** [Anmeldung]
- **GET `/api/v1/diagnostics`** [Admin]
- **GET `/api/v1/diagnostics/performance`** [Admin]
- **GET `/api/v1/diagnostics/test-stream.mp4`** [Anmeldung]
- **GET `/api/v1/epg`** [Anmeldung] – Parameter: `channel_id` (string|null), `hours` (integer, Standard 24), `include_past` (boolean, Standard false)
- **GET `/api/v1/epg/guide`** [Anmeldung] – Parameter: `category` (string|null), `channel_ids` (string|null), `q` (string|null), `start_iso` (string|null), `day_offset` (integer, Standard 0), `hours` (integer, Standard 6), `limit` (integer, Standard 50), `offset` (integer, Standard 0)
- **GET `/api/v1/epg/status`** [Anmeldung]
- **POST `/api/v1/epg/sync`** [Admin] – Body `[EpgSyncItem]`: -
- **GET `/api/v1/favorites`** [Anmeldung] – Parameter: `profile_id` (integer|null)
- **POST `/api/v1/favorites/toggle`** [Anmeldung] – Body `FavoriteToggleRequest`: `channel_id`* (string), `profile_id` (integer|null)
- **GET `/api/v1/health`** [frei]
- **GET `/api/v1/library/custom-folders`** [Anmeldung] – Parameter: `media_type` (string|null)
- **POST `/api/v1/library/custom-folders`** [Anmeldung] – Body `object`: -
- **DELETE `/api/v1/library/custom-folders/{folder_id}`** [Anmeldung] – Parameter: `folder_id`* (integer)
- **PUT `/api/v1/library/custom-folders/{folder_id}`** [Anmeldung] – Parameter: `folder_id`* (integer) – Body `object`: -
- **POST `/api/v1/library/custom-folders/{folder_id}/items`** [Anmeldung] – Parameter: `folder_id`* (integer) – Body `object`: -
- **GET `/api/v1/library/folders`** [Anmeldung] – Parameter: `media_type` (string, Standard "vod"), `view_mode` (string, Standard "merged"), `provider_id` (integer|null), `include_empty` (boolean, Standard false), `country` (string|null)
- **POST `/api/v1/media/cache-clear`** [Admin] – Body `object|null`: -
- **GET `/api/v1/media/cache-stats`** [Admin]
- **GET `/api/v1/media/favorites`** [Anmeldung] – Parameter: `country` (string|null)
- **GET `/api/v1/media/image`** [Anmeldung] – Parameter: `url`* (string), `w` (integer, Standard 240), `kind` (string, Standard "poster"), `retry_failed` (boolean, Standard false), `token` (string|null)
- **POST `/api/v1/media/metadata-cache-refresh`** [Admin]
- **POST `/api/v1/pair/poll`** [frei] – Body `PairPollIn`: `code`* (string), `poll_secret`* (string)
- **POST `/api/v1/pair/start`** [frei] – Body `PairStartIn`: `device_id`* (string), `device_name` (string), `client_type` (string)
- **POST `/api/v1/playback/beacon-stop`** [Anmeldung] – Parameter: `token` (string|null)
- **POST `/api/v1/playback/cleanup-stale`** [Admin]
- **POST `/api/v1/playback/confirm-frame`** [Anmeldung] – Body `FrameConfirmRequest`: `session_id`* (string), `video_width` (number|null), `video_height` (number|null), `audio_only` (boolean), `codec` (string|null), `audio_codec` (string|null), `container_format` (string|null), `player_engine` (string|null), `delivery_mode` (string|null), `client_platform` (string|null), `client_device_id` (string|null), `client_name` (string|null), `logical_media_id` (string|null), `start_ms` (number|null)
- **POST `/api/v1/playback/diagnose-and-validate`** [Anmeldung] – Body `OnDemandDiagnoseRequest`: `media_type` (string), `media_id`* (string), `client_platform` (string|null)
- **POST `/api/v1/playback/failure`** [Anmeldung] – Body `PlaybackFailureRequest`: `session_id`* (string), `channel_id`* (string), `error_class` (string), `error_detail` (string|null), additiv ab 5.0.0-beta8: `report_only` (bool), `http_status` (int|null), `phase` (`start`|`playback`), `client_platform` (string). Mit `report_only=true` (nur wenn `/api/v1/health` das Merkmal `playback_failure_report_only` meldet) wird der Fehler nur erfasst und die Sitzung beendet; Antwort `{status: recorded|ignored, category, error_class, session_closed, automatic_source_change: false, message}`. Keine neue Reservierung, kein Zugangswechsel.
- **POST `/api/v1/playback/heartbeat`** [Anmeldung] – Body `PlaybackHeartbeatRequest`: `session_id`* (string)
- **GET `/api/v1/playback/quality-cache`** [Admin] – Parameter: `content_type` (string|null), `content_id` (string|null)
- **POST `/api/v1/playback/reserve`** [Anmeldung] – Body `ReservePlaybackRequest`: `channel_id`* (string), `device_id` (string), `client_id` (string|null), `preferred_mode` (string), `preferred_quality` (string|null), `quality_mode` (string|null), `max_resolution` (string|null), `preferred_source_id` (integer|null), `preferred_provider_id` (integer|null), `keep_session_id` (string|null), `strict_selection` (boolean) – Antwort `ReservePlaybackResponse`
- **GET `/api/v1/playback/sessions`** [Admin]
- **POST `/api/v1/playback/stop`** [Anmeldung] – Body `PlaybackStopRequest`: `session_id`* (string)
- **GET `/api/v1/playback/telemetry`** [Admin]
- **POST `/api/v1/playback/telemetry`** [Anmeldung] – Body `PlaybackTelemetryRequest`: `session_id`* (string), `video_width` (integer|null), `video_height` (integer|null), `video_codec` (string|null), `audio_codec` (string|null), `bitrate_kbps` (integer|null), `fps` (number|null)
- **GET `/api/v1/profile/design/export`** [Anmeldung]
- **POST `/api/v1/profile/design/import`** [Anmeldung] – Body `object`: -
- **POST `/api/v1/profile/design/restore-safe`** [Anmeldung]
- **GET `/api/v1/profile/preferences`** [Anmeldung]
- **POST `/api/v1/profile/preferences`** [Anmeldung] – Body `object`: -
- **GET `/api/v1/profiles`** [Anmeldung]
- **POST `/api/v1/profiles`** [Anmeldung] – Body `ProfileCreateRequest`: `name`* (string), `parental_pin_enabled` (boolean)
- **GET `/api/v1/providers`** [Admin]
- **POST `/api/v1/providers`** [Admin] – Parameter: `name`* (string), `priority`* (integer), `max_concurrent_streams` (integer, Standard 5), `portal_url` (string|null), `user_agent` (string|null)
- **GET `/api/v1/providers/{provider_id}/macs`** [Admin] – Parameter: `provider_id`* (integer)
- **POST `/api/v1/providers/{provider_id}/macs`** [Admin] – Parameter: `provider_id`* (integer) – Body `MacCreateRequest`: `mac_address`* (string), `label` (string|null), `max_concurrent_streams` (integer)
- **GET `/api/v1/search`** [Anmeldung] – Parameter: `q` (string, Standard ""), `country` (string|null), `limit` (integer, Standard 50)
- **GET `/api/v1/series/categories`** [Anmeldung] – Parameter: `country` (string|null), `provider_id` (integer|null), `view_mode` (string, Standard "merged"), `include_empty` (boolean, Standard false)
- **GET `/api/v1/series/episodes/{episode_id}/sources`** [Anmeldung] – Parameter: `episode_id`* (integer)
- **GET `/api/v1/series/items`** [Anmeldung] – Parameter: `category_id` (integer|null), `folder_key` (string|null), `category_ids` (string|null), `q` (string|null), `country` (string|null), `language` (string|null), `provider_id` (integer|null), `group_duplicates` (boolean, Standard true), `only_favorites` (boolean, Standard false), `favorites_only` (boolean, Standard false), `year` (string|null), `decade` (string|null), `year_from` (integer|null), `year_to` (integer|null), `release_from` (string|null), `release_to` (string|null), `episode_since` (string|null), `added_range` (string|null), `added_from` (string|null), `added_to` (string|null), `genre` (string|null), `quality` (string|null), `min_quality` (string|null), `max_quality` (string|null), `verified_only` (boolean, Standard false), `watch_status` (string|null), `min_seasons` (integer|null), `sort_by` (string|null), `limit` (integer, Standard 200), `offset` (integer, Standard 0)
- **GET `/api/v1/series/{series_id}/episodes`** [Anmeldung] – Parameter: `series_id`* (integer), `ensure` (boolean, Standard true), `refresh` (boolean, Standard false)
- **POST `/api/v1/series/{series_id}/episodes/cache`** [Admin] – Parameter: `series_id`* (integer) – Body `[SeriesEpisodeInput]`: -
- **GET `/api/v1/server/identity`** [frei]
- **POST `/api/v1/server/mode`** [Admin] – Parameter: `mode`* (string)
- **GET `/api/v1/server/status`** [Anmeldung]
- **GET `/api/v1/stream/channel/{channel_id}`** [Anmeldung] – Parameter: `channel_id`* (string), `st` (string|null)
- **GET `/api/v1/stream/episode/{episode_id}`** [Anmeldung] – Parameter: `episode_id`* (integer), `st` (string|null)
- **GET `/api/v1/stream/movie/{vod_id}`** [Anmeldung] – Parameter: `vod_id`* (integer), `st` (string|null)
- **GET `/api/v1/stream/vod/{vod_id}`** [Anmeldung] – Parameter: `vod_id`* (integer), `st` (string|null)
- **GET `/api/v1/studio/active-layout`** [Anmeldung] – Parameter: `target` (string, Standard "web")
- **GET `/api/v1/studio/projects`** [Anmeldung]
- **POST `/api/v1/studio/projects`** [Admin] – Body `object`: -
- **DELETE `/api/v1/studio/projects/{project_id}`** [Admin] – Parameter: `project_id`* (integer)
- **GET `/api/v1/studio/projects/{project_id}`** [Anmeldung] – Parameter: `project_id`* (integer)
- **PUT `/api/v1/studio/projects/{project_id}`** [Admin] – Parameter: `project_id`* (integer) – Body `object`: -
- **POST `/api/v1/studio/projects/{project_id}/publish`** [Admin] – Parameter: `project_id`* (integer) – Body `object|null`: -
- **POST `/api/v1/studio/projects/{project_id}/rollback`** [Admin] – Parameter: `project_id`* (integer) – Body `object`: -
- **POST `/api/v1/studio/projects/{project_id}/validate`** [Admin] – Parameter: `project_id`* (integer) – Body `object|null`: -
- **GET `/api/v1/studio/registry`** [Anmeldung]
- **GET `/api/v1/tls/ca.crt`** [frei]
- **GET `/api/v1/user/providers`** [Anmeldung]
- **GET `/api/v1/vod/categories`** [Anmeldung] – Parameter: `country` (string|null), `provider_id` (integer|null), `view_mode` (string, Standard "merged"), `include_empty` (boolean, Standard false)
- **POST `/api/v1/vod/favorites/toggle`** [Anmeldung] – Body `MediaFavoriteToggleRequest`: `media_type`* (string), `item_id`* (integer)
- **GET `/api/v1/vod/filters`** [Anmeldung] – Parameter: `media_type` (string, Standard "vod"), `view_mode` (string|null), `provider_id` (integer|null), `folder_key` (string|null), `category_id` (integer|null)
- **GET `/api/v1/vod/items`** [Anmeldung] – Parameter: `category_id` (integer|null), `folder_key` (string|null), `category_ids` (string|null), `q` (string|null), `country` (string|null), `language` (string|null), `provider_id` (integer|null), `group_duplicates` (boolean, Standard true), `only_favorites` (boolean, Standard false), `favorites_only` (boolean, Standard false), `year` (string|null), `decade` (string|null), `year_from` (integer|null), `year_to` (integer|null), `release_from` (string|null), `release_to` (string|null), `added_range` (string|null), `added_from` (string|null), `added_to` (string|null), `genre` (string|null), `quality` (string|null), `min_quality` (string|null), `max_quality` (string|null), `verified_only` (boolean, Standard false), `watch_status` (string|null), `sort_by` (string|null), `limit` (integer, Standard 200), `offset` (integer, Standard 0)
- **GET `/api/v1/vod/items/{vod_id}`** [Anmeldung] – Parameter: `vod_id`* (integer)
- **GET `/api/v1/vod/items/{vod_id}/sources`** [Anmeldung] – Parameter: `vod_id`* (integer)
- **POST `/api/v1/vod/progress`** [Anmeldung] – Body `VodProgressRequest`: `media_type`* (string), `item_id`* (integer), `position_ms`* (integer), `duration_ms` (integer)
- **POST `/api/v1/vod/reserve`** [Anmeldung] – Body `VodReserveRequest`: `media_type`* (string), `item_id`* (integer), `device_id` (string), `exclude_mac_ids` ([integer]), `preferred_quality` (string|null), `quality_mode` (string|null), `max_resolution` (string|null), `preferred_source_id` (integer|null), `preferred_provider_id` (integer|null), `keep_session_id` (string|null), `strict_selection` (boolean), `preferred_item_id` (integer|null)
- **GET `/api/v1/web/direct/{session_id}`** [Anmeldung] – Parameter: `session_id`* (string), `token` (string|null)
- **GET `/api/v1/web/hls/{session_id}/{filename}`** [Anmeldung] – Parameter: `session_id`* (string), `filename`* (string), `token` (string|null)
- **POST `/api/v1/web/play`** [Anmeldung] – Body `WebPlayRequest`: `channel_id` (string|null), `media_type` (string), `item_id` (integer|null), `device_id` (string), `gateway` (string|null), `start_sec` (number|null), `buffer_profile` (string|null), `preferred_quality` (string|null), `quality_mode` (string|null), `max_resolution` (string|null), `preferred_source_id` (integer|null), `preferred_provider_id` (integer|null), `preferred_item_id` (integer|null), `keep_session_id` (string|null), `strict_selection` (boolean), `failed_session_id` (string|null), `failure_error_class` (string|null), `failure_error_detail` (string|null), `exclude_source_ids` ([integer]|null), `compat_transcode` (boolean), `client_platform` (string|null)
- **GET `/api/v1/web/session/{session_id}/meta`** [Anmeldung] – Parameter: `session_id`* (string), `token` (string|null)
- **GET `/api/v1/web/stream/{session_id}`** [Anmeldung] – Parameter: `session_id`* (string), `token` (string|null), `start` (number|null)

`*` = Pflicht. Typen laut Server-Schema; weitere optionale Filter der Listen (Jahr, Genre, Qualitaet, Sortierung, Favoriten …) stehen in den Parametern oben.

### Modelle

`ChannelOut`: `id` (string), `name` (string), `normalized_name` (string), `epg_id` (string|null), `category` (string), `logo_url` (string|null), `channel_number` (integer|null), `sources_count` (integer), `primary_provider` (string|null), `is_favorite` (boolean), `country_code` (string|null), `is_german` (boolean), `portal_category_id` (string|null), `available_qualities` ([string]), `providers_list` ([string]), `quality_verified` (boolean), `source_id` (integer|null), `logical_key` (string|null), `epg_now` (object|null), `epg_next` (object|null)

## 6. Kompatibilitaet

- Der Server meldet `api_version` und `min_client_api`. Eine App prueft beim Start `server/identity`: Ist `api_version` groesser als die eigene bekannte Hauptversion oder `min_client_api` groesser als die eigene API-Version, zeigt sie einen Hinweis statt zu arbeiten.
- Server, Installer, Updatepaket und App werden unabhaengig versioniert. Ein reines App-Update braucht kein Server-Update; kompatible Server-Updates brauchen kein App-Update.
- Nur Kombinationen, die tatsaechlich geprueft wurden, gelten als kompatibel (siehe `COMPATIBILITY.md`).
