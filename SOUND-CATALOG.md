# Soundstripe catalog & sound engine (web/PWA)

This app **does not download, bundle, or embed any Soundstripe audio**. No valid
Soundstripe licence is available, so only a *catalog* of chosen entries is stored
here (public preview URLs only). Until licensed files are installed, every UI cue
is generated locally with the Web Audio API (short, subtle, low-volume oscillator
tones), so the app stays silent-free of copyright issues and still works offline.

## Curated entries

| Kind (`id`) | Soundstripe entry | Public URL | Intended use | Local filename slot |
|---|---|---|---|---|
| `CLICK` | SCI FI DEVICE UI Click Menu Mouse 01 | https://www.soundstripe.com/library/sound-effects/114759 | generic button click | `web/sounds/ui-click.wav` |
| `SELECT` | Click Positive Short Single 01 | https://www.soundstripe.com/library/sound-effects/66861 | tab / chip / selection | `web/sounds/ui-select.wav` |
| `OPEN` | SCI FI DEVICE Quick Menu Swipe Pitch Down Synthetic Whoosh 01 | https://www.soundstripe.com/library/sound-effects/115090 | navigation / open screen | `web/sounds/ui-open.wav` |
| `SUCCESS` | Ring Bell Notification Success 01 | https://www.soundstripe.com/library/sound-effects/62120 | save, successful action | `web/sounds/ui-success.wav` |
| `NOTIFICATION` | Celesta Notification High 01 | https://www.soundstripe.com/library/sound-effects/72558 | notification / refresh | `web/sounds/ui-notification.wav` |
| `ERROR` | Digital Error Low 01 | https://www.soundstripe.com/library/sound-effects/23182 | failed request | `web/sounds/ui-error.wav` |
| `DENY` | User Interface Deny 11 | https://www.soundstripe.com/library/sound-effects/92962 | access denied / blocked | `web/sounds/ui-deny.wav` |
| `ALERT` | UI ALARM Airy Bell Positive 02 | https://www.soundstripe.com/library/sound-effects/120152 | alert / offline | `web/sounds/ui-alert.wav` |
| `DELETE` | Modern Error Percussive Neutral 01 | https://www.soundstripe.com/library/sound-effects/71661 | delete / discard | `web/sounds/ui-delete.wav` |
| `LOGIN` | Retro Computer Successful | https://www.soundstripe.com/library/sound-effects/33056 | successful sign-in | `web/sounds/ui-login.wav` |

`save` is an alias of `SUCCESS`; `navigate` is an alias of `OPEN`; `notify` is an
alias of `NOTIFICATION`. The same ids are exposed in `app.js` as `SOUND_CATALOG`.

## Licence note

The URLs above are **public Soundstripe catalogue pages used as references only**.
No audio file from Soundstripe is included in this repository, and no preview or
download is embedded. A valid Soundstripe licence (and the applicable terms for
web/app use) must be obtained before placing any downloaded file in `web/sounds/`.
If that is not done, keep the catalog and the Web Audio fallback — the app behaves
correctly without any binary assets.

## Installing licensed files later

1. Download the licensed files using your own Soundstripe account/licence.
2. Place them in `web/sounds/` using exactly the filenames in the table above
   (e.g. `web/sounds/ui-click.wav`). Other formats work too if you update the
   manifest path.
3. Edit `web/sounds/manifest.json` and map the catalog id to the file path, e.g.:

   ```json
   {
     "version": 1,
     "autoDetect": false,
     "files": {
       "CLICK": "sounds/ui-click.wav",
       "SUCCESS": "sounds/ui-success.wav",
       "LOGIN": "sounds/ui-login.wav"
     }
   }
   ```

   Alternatively set `"autoDetect": true` (with `"files": {}`) to have the engine
   probe the documented filenames automatically with a `HEAD` request. This is
   off by default so that a fresh install produces no 404 requests.
4. Deploy as usual. `app.js` prefers a registered local file; if it is missing or
   cannot be played, it falls back to the oscillator cue for that kind.

## Sound toggle

Settings → **Sound effects** toggles `localStorage['netops.sound']` (`0` = off).
The same setting is honoured by every wired cue (navigation, save, error, deny,
delete, login, notification/refresh, offline alert).
