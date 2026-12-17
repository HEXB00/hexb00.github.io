# API-Endpunkte (Client-Schnittstelle)

API-Version 3.1.0, Server 5.0.0-beta7. Diese Liste wird mit `tools/gen_api_doc.py` aus den registrierten Routen erzeugt.

Dazu kommen 193 Verwaltungsrouten unter `/api/v1/admin/` (nur Administrator, nicht fuer Apps gedacht).

| Methode | Pfad | Zugriff |
|---|---|---|
| POST | `/api/v1/auth/login` | keine Anmeldung |
| POST | `/api/v1/auth/logout` | Anmeldung |
| POST | `/api/v1/auth/refresh` | keine Anmeldung |
| POST | `/api/v1/auth/session-cookie` | Anmeldung |
| GET | `/api/v1/catalog/folders` | Anmeldung |
| GET | `/api/v1/catalog/series/{series_id}/episodes-unified` | Anmeldung |
| GET | `/api/v1/catalog/sources/{media_type}/{media_id}` | Anmeldung |
| POST | `/api/v1/catalog/sync` | Administrator |
| GET | `/api/v1/catalog/unified/channels` | Anmeldung |
| GET | `/api/v1/categories` | Anmeldung |
| GET | `/api/v1/channels` | Anmeldung |
| POST | `/api/v1/channels/custom-priority` | Administrator |
| POST | `/api/v1/channels/link` | Administrator |
| GET | `/api/v1/channels/{channel_id}/sources` | Anmeldung |
| GET | `/api/v1/channels/{channel_id}/variants` | Anmeldung |
| POST | `/api/v1/client/agent/heartbeat` | Anmeldung |
| POST | `/api/v1/client/catalog-jobs/claim` | Administrator |
| POST | `/api/v1/client/catalog-jobs/{job_id}/complete` | Administrator |
| POST | `/api/v1/client/catalog-jobs/{job_id}/progress` | Administrator |
| POST | `/api/v1/client/logs` | Anmeldung |
| GET | `/api/v1/client/readiness` | Anmeldung |
| GET | `/api/v1/diagnostics` | Administrator |
| GET | `/api/v1/diagnostics/performance` | Administrator |
| GET | `/api/v1/diagnostics/test-stream.mp4` | Anmeldung |
| GET | `/api/v1/epg` | Anmeldung |
| GET | `/api/v1/epg/guide` | Anmeldung |
| GET | `/api/v1/epg/status` | Anmeldung |
| POST | `/api/v1/epg/sync` | Administrator |
| GET | `/api/v1/favorites` | Anmeldung |
| POST | `/api/v1/favorites/toggle` | Anmeldung |
| GET | `/api/v1/health` | keine Anmeldung |
| GET | `/api/v1/library/custom-folders` | Anmeldung |
| POST | `/api/v1/library/custom-folders` | Anmeldung |
| DELETE | `/api/v1/library/custom-folders/{folder_id}` | Anmeldung |
| PUT | `/api/v1/library/custom-folders/{folder_id}` | Anmeldung |
| POST | `/api/v1/library/custom-folders/{folder_id}/items` | Anmeldung |
| GET | `/api/v1/library/folders` | Anmeldung |
| POST | `/api/v1/media/cache-clear` | Administrator |
| GET | `/api/v1/media/cache-stats` | Administrator |
| GET | `/api/v1/media/favorites` | Anmeldung |
| GET | `/api/v1/media/image` | Anmeldung |
| POST | `/api/v1/media/metadata-cache-refresh` | Administrator |
| POST | `/api/v1/pair/poll` | keine Anmeldung |
| POST | `/api/v1/pair/start` | keine Anmeldung |
| POST | `/api/v1/playback/beacon-stop` | Anmeldung |
| POST | `/api/v1/playback/cleanup-stale` | Administrator |
| POST | `/api/v1/playback/confirm-frame` | Anmeldung |
| POST | `/api/v1/playback/diagnose-and-validate` | Anmeldung |
| POST | `/api/v1/playback/failure` | Anmeldung |
| POST | `/api/v1/playback/heartbeat` | Anmeldung |
| GET | `/api/v1/playback/quality-cache` | Administrator |
| POST | `/api/v1/playback/reserve` | Anmeldung |
| GET | `/api/v1/playback/sessions` | Administrator |
| POST | `/api/v1/playback/stop` | Anmeldung |
| GET | `/api/v1/playback/telemetry` | Administrator |
| POST | `/api/v1/playback/telemetry` | Anmeldung |
| GET | `/api/v1/profile/design/export` | Anmeldung |
| POST | `/api/v1/profile/design/import` | Anmeldung |
| POST | `/api/v1/profile/design/restore-safe` | Anmeldung |
| GET | `/api/v1/profile/preferences` | Anmeldung |
| POST | `/api/v1/profile/preferences` | Anmeldung |
| GET | `/api/v1/profiles` | Anmeldung |
| POST | `/api/v1/profiles` | Anmeldung |
| GET | `/api/v1/providers` | Administrator |
| POST | `/api/v1/providers` | Administrator |
| GET | `/api/v1/providers/{provider_id}/macs` | Administrator |
| POST | `/api/v1/providers/{provider_id}/macs` | Administrator |
| GET | `/api/v1/search` | Anmeldung |
| GET | `/api/v1/series/categories` | Anmeldung |
| GET | `/api/v1/series/episodes/{episode_id}/sources` | Anmeldung |
| GET | `/api/v1/series/items` | Anmeldung |
| GET | `/api/v1/series/{series_id}/episodes` | Anmeldung |
| POST | `/api/v1/series/{series_id}/episodes/cache` | Administrator |
| GET | `/api/v1/server/identity` | keine Anmeldung |
| POST | `/api/v1/server/mode` | Administrator |
| GET | `/api/v1/server/status` | Anmeldung |
| GET | `/api/v1/stream/channel/{channel_id}` | Anmeldung |
| GET | `/api/v1/stream/episode/{episode_id}` | Anmeldung |
| GET | `/api/v1/stream/movie/{vod_id}` | Anmeldung |
| GET | `/api/v1/stream/vod/{vod_id}` | Anmeldung |
| GET | `/api/v1/studio/active-layout` | Anmeldung |
| GET | `/api/v1/studio/projects` | Anmeldung |
| POST | `/api/v1/studio/projects` | Administrator |
| DELETE | `/api/v1/studio/projects/{project_id}` | Administrator |
| GET | `/api/v1/studio/projects/{project_id}` | Anmeldung |
| PUT | `/api/v1/studio/projects/{project_id}` | Administrator |
| POST | `/api/v1/studio/projects/{project_id}/publish` | Administrator |
| POST | `/api/v1/studio/projects/{project_id}/rollback` | Administrator |
| POST | `/api/v1/studio/projects/{project_id}/validate` | Administrator |
| GET | `/api/v1/studio/registry` | Anmeldung |
| GET | `/api/v1/tls/ca.crt` | keine Anmeldung |
| GET | `/api/v1/user/providers` | Anmeldung |
| GET | `/api/v1/vod/categories` | Anmeldung |
| POST | `/api/v1/vod/favorites/toggle` | Anmeldung |
| GET | `/api/v1/vod/filters` | Anmeldung |
| GET | `/api/v1/vod/items` | Anmeldung |
| GET | `/api/v1/vod/items/{vod_id}` | Anmeldung |
| GET | `/api/v1/vod/items/{vod_id}/sources` | Anmeldung |
| POST | `/api/v1/vod/progress` | Anmeldung |
| POST | `/api/v1/vod/reserve` | Anmeldung |
| GET | `/api/v1/web/direct/{session_id}` | Anmeldung |
| GET | `/api/v1/web/hls/{session_id}/{filename}` | Anmeldung |
| POST | `/api/v1/web/play` | Anmeldung |
| GET | `/api/v1/web/session/{session_id}/meta` | Anmeldung |
| GET | `/api/v1/web/stream/{session_id}` | Anmeldung |

Seiten: `/watch` (Webplayer), `/dashboard` (Admin Center), `/studio` (Design Studio), `/setup` (Ersteinrichtung im Browser).
