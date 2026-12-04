# Skycast

A responsive, single-page weather dashboard built with vanilla HTML, CSS, and JavaScript. Search a city for its current temperature, condition, humidity, and wind speed using OpenWeatherMap. No framework, dependencies, or build step.

**Live demo:** _Add your deployed URL here._

## Run locally

1. Open the `weather-app` folder in your editor.
2. Create an [OpenWeatherMap account](https://home.openweathermap.org/users/sign_up) and get a key from [your API keys page](https://home.openweathermap.org/api_keys). Use a key with access to the Current Weather API; newly created keys may need time to activate.
3. Open `js/config.js` and replace the placeholder with your own key:

   ```js
   export const API_KEY = 'YOUR_OPENWEATHERMAP_API_KEY';
   ```

   **Add the key locally.** `js/config.js` is intentionally ignored by Git. The supplied project folder includes a placeholder file; if you clone the repository, create `js/config.js` yourself with the line above. Never force-add your real key to Git.

4. Start a static web server from inside `weather-app`:

   ```powershell
   cd weather-app
   python -m http.server 8000 --bind 127.0.0.1
   ```

   On Windows, `py -m http.server 8000 --bind 127.0.0.1` also works if Python is installed through the launcher. VS Code's Live Server extension is another option.

5. Visit [http://127.0.0.1:8000](http://127.0.0.1:8000). Search for `Kochi`, `London`, or `Tokyo`, then click **Search** or press **Enter**. Use `London,GB` or `Portland,US` to narrow ambiguous names. Stop the Python server with **Ctrl+C**.

Use an HTTP server instead of double-clicking `index.html`: browsers restrict ES module imports on `file://` URLs. This is only a file server, not a build step.

## Files

```text
weather-app/
├── index.html
├── css/styles.css
├── js/
│   ├── config.js       # Local API key; not committed
│   ├── app.js          # Events, validation, and request coordination
│   ├── weather.js      # Fetch, response validation, and typed errors
│   └── ui.js           # Cards, icons, loading, and error rendering
├── assets/icons/
│   ├── rain.svg
│   ├── clear.svg
│   ├── clouds.svg
│   ├── mist.svg
│   └── fallback.svg
├── .gitignore
└── README.md
```

## Behavior

- One form handles both Enter and button submission. Blank or whitespace-only input never calls the API.
- The button is disabled during each request, and an in-flight guard blocks duplicate submissions through Enter too. The previous result remains visible, dimmed, while updating and is kept if the update fails.
- The card shows the actual city/country returned by the API, rounded Celsius temperature, condition, humidity in percent, and wind speed in m/s. Observation time, when supplied, uses the city's UTC offset and includes the date.
- Rain, Clear, Clouds, and Mist have their own SVGs and background tones. All other conditions use the fallback icon and neutral theme; their actual condition text is preserved.
- The page starts with an empty state and no fabricated weather. Searches are the only source of weather requests.
- Light/dark appearance follows the device preference. Reduced-motion settings disable animation and transitions. Labels, keyboard focus, live announcements, and 44px minimum interactive targets support accessible use.
- Dynamic text uses `textContent`. API messages and stack traces never appear in the page. Caught failures are logged with `console.error` for debugging.

## API and error contract

`weather.js` exports one async function, `getWeatherByCity(city)`. It requests `https://api.openweathermap.org/data/2.5/weather` with `q`, `appid`, and `units=metric`, returns the parsed JSON after checking essential fields, and wraps failures in a `WeatherError` (`name`, `code`, `status`, and optional `cause`). All fetch and response parsing logic is inside `try/catch`. Requests time out after 12 seconds, including response-body loading.

| Code | Meaning |
| --- | --- |
| `EMPTY_CITY` | Empty input; no request sent |
| `CONFIG_ERROR` | Missing local config, blank key, or placeholder key |
| `CITY_NOT_FOUND` | HTTP 404 |
| `INVALID_API_KEY` | HTTP 401 |
| `NETWORK_ERROR` | Failed connection or browser Fetch network error |
| `HTTP_ERROR` | Any other HTTP failure; 429 has a specific friendly banner |
| `TIMEOUT` | Request exceeded 12 seconds |
| `INVALID_RESPONSE` | Invalid JSON or missing essential weather fields |

Every error banner has a keyboard-accessible dismiss button. Dismissing returns focus to the search field. No background retries consume API calls.

This app uses **current observations**, not an hourly or multi-day forecast. The direct city-name lookup is used to match this project's single-endpoint requirement. OpenWeather still documents it but marks the built-in geocoder as deprecated; its recommended approach for future expansion is a separate Geocoding API lookup followed by a coordinate request.

References: [Current Weather API](https://openweathermap.org/api/current), [API troubleshooting](https://openweathermap.org/faq).

## Check the app

1. Submit spaces: confirm the city prompt appears and no weather request is sent.
2. Search a real city using Enter, then another using the button: check all values, units, and icon.
3. Throttle the browser connection: confirm the loading message, disabled button, and one request even with repeated Enter presses.
4. Search a nonsense city: dismiss the friendly 404 banner and successfully search again.
5. Temporarily test an invalid key or DevTools offline mode: verify friendly errors and recovery. Restore the real local key and reload after changing configuration.
6. Check a narrow mobile viewport and desktop, both OS themes, keyboard-only navigation, and reduced-motion mode.

## Git and deployment

Descriptive implementation commits are included in the local repository. View them with `git log --oneline`. The downloadable archive also preserves this `.git` history and the ignored placeholder configuration. There is no remote configured and nothing has been published.

To deploy later, publish this folder's static files and provide `js/config.js` on the host separately, since it is excluded from Git. Set the live demo URL above after deployment. A browser-only app sends its API key to the browser; `.gitignore` prevents accidental commits but does not hide a deployed key from visitors. Use a server-side proxy if a future deployment needs to keep the key private.
