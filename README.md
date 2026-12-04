# Skycast

A responsive weather dashboard built with vanilla HTML, CSS, and JavaScript. Search a city for its current conditions, temperature, humidity, and wind speed.

**Live demo:** _[Add your Vercel URL here.](https://skycast-henna-tau.vercel.app/)_

## Features

- City search using the Search button or Enter key.
- Temperature in Celsius, humidity in percent, and wind speed in m/s.
- Weather icons and backgrounds that adapt to the current condition.
- Automatic light and dark themes with a responsive mobile layout.
- Keyboard accessibility, reduced-motion support, and dismissible errors.
- Server-side API key storage and an environment-controlled search toggle.

Skycast displays current observations. Hourly and multi-day forecasts are not included.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, JavaScript ES modules |
| Weather data | OpenWeatherMap Current Weather API |
| Backend | Vercel Function using Node.js |
| Hosting | Vercel |

The frontend has no framework, runtime dependencies, or build step.

## Local setup

You need Node.js with npm, a Vercel account, and an [OpenWeatherMap API key](https://home.openweathermap.org/api_keys).

1. Open a terminal in the `skycast` project folder containing `index.html`.
2. Create `.env.local` from `.env.example` if it does not already exist. Preserve any existing local values.
3. Add your key to `.env.local`:

   ```dotenv
   OPENWEATHER_API_KEY=your_actual_api_key
   WEATHER_ENABLED=true
   ```

4. Start the app:

   ```powershell
   npx vercel dev
   ```

5. Complete the CLI sign-in and project setup if prompted. Select **Other** as the framework, then open the local URL printed in the terminal.

Try `Kochi`, `London,GB`, or `Tokyo`. Add a country code to distinguish cities with the same name.

Use `vercel dev` for weather searches. Python's HTTP server and Live Server can display the frontend but cannot run the API function. Restart local development after changing `.env.local`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `OPENWEATHER_API_KEY` | Yes | Your server-side OpenWeatherMap key |
| `WEATHER_ENABLED` | No | `true` enables searches; `false` pauses them. Defaults to enabled. |

Keep credentials in `.env.local` locally and in Vercel's environment settings when deployed. Real environment files are excluded from Git and deployment uploads. `.env.example` contains placeholders only. The older `js/config.js` is no longer used.

## Deploy to Vercel

1. Push the Skycast Git repository to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new).
3. Use the settings below. `vercel.json` supplies the framework, build, and output defaults.
4. Add `OPENWEATHER_API_KEY` under **Settings > Environment Variables** for Production and Preview as needed. Optionally add `WEATHER_ENABLED=true`.
5. Deploy, test a city search, and add your website URL to the live demo placeholder above.

| Setting | Value |
| --- | --- |
| Project name | `skycast`, if available |
| Root Directory | Folder containing `index.html` and `api/` |
| Framework Preset | Other |
| Build Command | Empty |
| Output Directory | `.` |

When pushing this project's Git repository, its root already contains `index.html`. Redeploy after changing Vercel environment variables to apply the new values.

## Project structure

All paths below are relative to the `skycast/` project folder.

| Path | Purpose |
| --- | --- |
| `index.html` | Page structure and weather card template |
| `css/styles.css` | Responsive layout, themes, and animations |
| `js/app.js` | Form events, validation, and request coordination |
| `js/weather.js` | Browser requests and typed errors |
| `js/ui.js` | Cards, icons, loading states, and error banners |
| `api/weather.js` | Server-side OpenWeatherMap requests |
| `assets/icons/` | Rain, Clear, Clouds, Mist, and fallback SVGs |
| `.env.example` | Environment variable template |
| `.gitignore` | Local files excluded from version control |
| `.vercelignore` | Files excluded from deployment uploads |
| `vercel.json` | Vercel deployment settings |

## How it works

The browser requests `/api/weather?city=Kochi`. The Vercel Function checks the environment settings, reads the API key, and fetches metric weather data from OpenWeatherMap. It returns weather fields to the browser while keeping the key on the server.

Empty input is rejected before a request, and duplicate submissions are blocked while loading. Requests time out after 10 seconds on the server and 12 seconds in the browser. Missing cities, connection failures, invalid credentials, and service errors produce friendly banners. Dynamic text uses `textContent`.

## Quick checks

- Search using both Enter and the Search button.
- Submit spaces or an unknown city and check the error message.
- Confirm duplicate submissions are blocked while loading.
- Set `WEATHER_ENABLED=false` and confirm searches are paused.
- Check mobile layout, keyboard navigation, both themes, and reduced motion.

## Resources

- [OpenWeatherMap Current Weather API](https://openweathermap.org/api/current)
- [OpenWeatherMap API troubleshooting](https://openweathermap.org/faq)
- [Vercel documentation](https://vercel.com/docs)
