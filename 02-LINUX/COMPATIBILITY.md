# Kompatibilitaet und Schnittstelle / Compatibility and interface

Dieses Dokument beschreibt, was ein Client (zum Beispiel die Android-App HEXBOO TV Next) vom Server erwarten darf. Es listet nur Schnittstellen, die im Server tatsaechlich vorhanden sind. / This document describes what a client (for example the Android app HEXBOO TV Next) may expect from the server. It lists only interfaces that actually exist.

## Versionen / Versions
| Komponente / Component | Version |
|---|---|
| Server, Webplayer (Release / release) | 5.0.0-beta8 |
| Admin Center, Installer-Skripte / installer scripts (unveraendert / unchanged) | 5.0.0-beta7 |
| API (`/api/v1`) | 3.1.0 (Hauptversion 3 / major version 3; 3.1.0 nur additiv gegenueber 3.0.0 / additive over 3.0.0) |
| Kleinste unterstuetzte Client-API / minimum client API | 3.0.0 |

`GET /api/v1/server/identity` (ohne Anmeldung / no login) liefert `name`, `server_id` (stabil je Installation), `version`, `api_version`, `min_client_api`, `components` (Version je Komponente: server, api, admin_center, webplayer, installer), `ca_fingerprint_sha256` und `tls.fingerprint_sha256` (gleicher Wert). Ein Client prueft dort die API-Hauptversion. Eine neue App-Version braucht weder neuen Installer noch Server-Neustart, solange die API-Hauptversion gleich bleibt. Innerhalb einer Hauptversion werden nur Felder hinzugefuegt, nie entfernt oder umgedeutet. / A client checks the API major version there. A new app version needs neither a new installer nor a server restart as long as the major version is unchanged. Within a major version fields are only added, never removed or changed in meaning.

## Verbindung / Connection
- Nur HTTPS. Jede Installation hat eigene Zertifizierungsstelle (`GET /api/v1/tls/ca.crt`, nur oeffentlicher Teil) oder ein eigenes bzw. oeffentliches Zertifikat. Die Pruefung des Zertifikats darf nie abgeschaltet werden. / HTTPS only. Each installation has its own CA (public part at `GET /api/v1/tls/ca.crt`) or a custom/public certificate. Certificate verification must never be disabled.
- Kopplung ohne Passwortweitergabe: `POST /api/v1/pair/start`, `POST /api/v1/pair/poll`; Freigabe durch den Administrator. / Pairing without sharing passwords: `pair/start`, `pair/poll`; approval by the administrator.
- Anmeldung `POST /api/v1/auth/login`, Erneuerung `POST /api/v1/auth/refresh` (Bearer-Token). / Login and refresh with bearer tokens.
- Aenderung von IP, Name oder Port erfordert keine Neuinstallation des Servers. Die App speichert Servername oder Adresse und verbindet sich neu. / A change of IP, name or port requires no reinstall.

## EPG (zentral gespeichert / centrally stored)
Der Server holt EPG-Daten selbst aus den vom Administrator eingerichteten Quellen. Clients lesen nur die gespeicherten Daten; es gibt keinen Abruf externer Quellen beim Senderwechsel. EPG existiert nur fuer einzelne Live-Sender. / The server fetches EPG itself from the sources set up by the administrator. Clients only read stored data; no external request on channel switch. EPG exists only for individual live channels.

| Aufruf / Call | Zweck / Purpose |
|---|---|
| `GET /api/v1/channels` | Senderliste; jede Zeile enthaelt `epg_now` und `epg_next` (Titel, `start_utc`, `end_utc`, `start_ts`, `end_ts`, `progress_pct`, `remaining_minutes`) |
| `GET /api/v1/epg?channel_id=<id>&hours=12` | Sendungen eines Senders mit allen Feldern |
| `GET /api/v1/epg/guide?channel_ids=a,b&start_iso=...&hours=6&limit=50&offset=0&q=&category=` | Zeitachse fuer mehrere Sender, je Sender `now_program`, `next_program`, `programs` |
| `GET /api/v1/epg/status` | Abdeckung, letzte und naechste Aktualisierung, `epg_api_version` (1) |

Sendungsfelder / programme fields: `epg_channel_id`, `title`, `subtitle`, `description`, `category`, `age_rating`, `icon_url`, `episode_info`, `start_utc`, `end_utc`, `start_ts`, `end_ts`, `duration_minutes`, `is_now`, `progress_pct`, `remaining_minutes`.

- Schluessel ist die Sender-ID des Servers (`id` in der Senderliste). Die ID bleibt ueber Aktualisierungen stabil. Sind mehrere Anbieter zu einem Sender verknuepft, gilt ein EPG fuer alle. / The key is the server's channel id; it stays stable across refreshes. Linked providers share one EPG.
- Alle Zeiten sind UTC. `start_ts`/`end_ts` sind Epochensekunden und fuer Anzeige und Fortschritt zu bevorzugen. Die Anzeige in Ortszeit (inklusive Sommerzeit) ist Sache des Clients. / All times are UTC; prefer the epoch fields; the client renders local time.
- Fuer denselben Sender liefern alle drei Aufrufe dieselbe aktuelle und naechste Sendung. / All three calls return the same current and next programme for a channel.
- `POST /api/v1/epg/sync` (nur Administrator) bleibt aus Kompatibilitaetsgruenden bestehen; die App soll es nicht verwenden. / `POST /api/v1/epg/sync` (admin only) remains for compatibility; the app should not use it.

## Fehlercodes / Error codes
HTTP 401 nicht angemeldet oder Token abgelaufen (erneuern), 403 keine Berechtigung oder fehlender CSRF-Schutz bei Browser-Sitzungen, 404 nicht gefunden, 409 Konflikt (zum Beispiel `SOURCE_EXISTS`: je Portal-Adresse nur eine aktive Quelle), 413 zu gross, 429 zu viele Versuche, 503 Dienst beschaeftigt. Fehlerkoerper (ab API 3.1.0): `{"detail": "...", "code": "...", "message": "...", "retryable": false}`; `detail` bleibt wie bisher, `code` ist ein stabiler maschinenlesbarer Wert (zum Beispiel `UNAUTHORIZED`, `PROVIDER_LIMIT_REACHED`, `MAC_BUSY`, `DEVICE_NOT_ASSIGNED`, `SESSION_EXPIRED`), `retryable` sagt, ob ein spaeterer Versuch mit derselben Identitaet sinnvoll sein kann (nie mit einer anderen). Die Sprache der Meldung waehlt der Client mit `X-Hexboo-Lang: de|en` oder `Accept-Language` (Standard deutsch). / Error body (from API 3.1.0): `{"detail","code","message","retryable"}`; `detail` unchanged; `code` is a stable machine-readable value; `retryable` says whether a later attempt with the same identity may make sense (never with a different one). The message language is chosen with `X-Hexboo-Lang: de|en` or `Accept-Language` (default German).

`GET /api/v1/health` enthaelt zusaetzlich `features` (Liste der verfuegbaren Funktionen, z. B. `epg`, `epg_status`, `pairing`, `structured_errors`) und keine internen Angaben mehr (kein `pid`, kein Dateipfad). / `health` also lists `features` and no longer exposes internals.

## Zugaenge / Access
Die App baut keine eigene Zugangsverwaltung auf. Eine Quelle kann mehrere eigene, autorisierte Zugaenge haben, die der Server einzeln verwaltet (Status, Kapazitaet, laufende Sitzungen). Nach einer Ablehnung oder Sperre durch den Anbieter werden keine alternativen Zugaenge ausprobiert. / The app does not build its own access management. A source may have several own authorised accesses, managed individually by the server (status, capacity, running sessions). After a provider refusal or block no alternative access is tried.

## Live-Strom beendet / Live stream ended (ab / from 5.0.0-beta8)
Live hat kein regulaeres Ende. Endet der Server-Strom einer Live-Sitzung (`GET /api/v1/web/stream/{session_id}` liefert EOF), darf der Client dieselbe URL derselben Sitzung begrenzt erneut abrufen (Empfehlung: hoechstens 2 Versuche ohne 60 s stabile Wiedergabe dazwischen). Der Server oeffnet die Quelle dann vor der Antwort neu (bis zu etwa 20 s bis zu den ersten Bytes). Scheitert das, antwortet er mit Fehlerkoerper: `410 LIVE_SOURCE_LINK_CONSUMED` (Einmal-Link verbraucht, nicht wiederholen), 401/403/429/456/458/459/462 (Ablehnung bzw. Limit der Quelle, nicht wiederholen, keine andere Identitaet versuchen), 502/503 mit `retryable: true` (voruebergehend). Bis Beta7 kam in diesen Faellen eine leere Antwort mit Status 200. / Live has no regular end. When the server stream of a live session ends (EOF), the client may request the same URL of the same session again, limited (recommended: at most 2 attempts without 60 s of stable playback in between). The server then reopens the source before answering (up to about 20 s until the first bytes). If that fails it answers with an error body: `410 LIVE_SOURCE_LINK_CONSUMED` (one-time link consumed, do not retry), 401/403/429/456/458/459/462 (refusal or limit of the source, do not retry, never try another identity), 502/503 with `retryable: true` (temporary). Up to Beta7 these cases returned an empty 200 response.

Wird die Sitzung waehrend des Neuoeffnens beendet (`POST /api/v1/playback/stop`, z. B. Zurueck oder Senderwechsel), verwirft der Server die Neueroeffnung und beendet den dabei gestarteten Prozess. Clients mit diesem Verhalten: Webplayer ab 5.0.0-beta8, HEXBOO TV Next ab 5.0.0-alpha10 (gegen Beta7 verhindert TV Next das Standbild ebenfalls, zeigt bei Ablehnungen aber nur einen allgemeinen Grund). / If the session is stopped while it is being reopened (`POST /api/v1/playback/stop`, e.g. Back or channel switch), the server discards the reopen and ends the process it started. Clients with this behaviour: webplayer from 5.0.0-beta8, HEXBOO TV Next from 5.0.0-alpha10 (against Beta7, TV Next also prevents the still image but shows only a generic reason for refusals).

## Vollstaendige Liste / Full list
Alle fuer Clients vorhandenen Routen mit Methode und Anmeldeanforderung stehen in `API-ENDPOINTS.md` (aus dem Server erzeugt, nicht von Hand gepflegt). Die automatische Schnittstellenbeschreibung des Servers ist aus Sicherheitsgruenden abgeschaltet. / All routes available to clients, with method and login requirement, are in `API-ENDPOINTS.md` (generated from the server, not hand-written). The server's automatic interface description is switched off for security reasons.

## Kein APK im Server / No APK in the server
Der Server liefert keine App aus und verwaltet keine App-Versionen. Die App wird getrennt veroeffentlicht und installiert. / The server ships and manages no app. The app is published and installed separately.
