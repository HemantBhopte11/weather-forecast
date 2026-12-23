# SkyPulse — Weather Forecast Website

A modern, responsive weather forecast web application built with **HTML5**, **CSS3**, **JavaScript**, and **Tailwind CSS** (zero build step required — ready for static hosting on **GitHub Pages**).

## Features

- **Live Global Weather & Air Quality**: Powered by the free [Open-Meteo](https://open-meteo.com/) Forecast, Geocoding, and Air Quality APIs (no API key required).
- **Dynamic Weather Themes**: Ambient glassmorphic gradients adapt to Clear Day, Clear Night, Cloudy, Rain, Thunderstorm, Snow, and Fog conditions.
- **City Search & Autocomplete**: Instant city lookup with keyboard navigation (`↑` / `↓` / `Enter` / `Esc`) and browser Geolocation support.
- **Saved Favorite Cities**: Pin or remove favorite cities, persisted in `localStorage`.
- **24-Hour Outlook & SVG Temperature Curve**: Interactive horizontal strip plus a smooth cubic-bezier temperature chart.
- **7-Day Extended Forecast**: Daily weather icons, precipitation probabilities, and proportional weekly temperature range bars.
- **Atmospheric Bento Metrics**: UV Index with sun advice, US AQI + PM2.5, Wind speed/gusts with rotating compass arrow, Humidity & Dew Point, Sunrise/Sunset solar arc, Visibility, and Surface Pressure.
- **Unit Switching**: Toggle between `°C` / `°F` and `km/h` / `mph` anytime.

## Project Structure

```text
weather-forecast/
├── index.html            # Semantic HTML layout + Tailwind CSS Play CDN
├── css/
│   └── styles.css        # Weather themes, glassmorphism, animations
├── js/
│   ├── weather-codes.js  # WMO code mappings, custom SVG icons, metric helpers
│   └── app.js            # API integration, state management, SVG charts
├── .gitignore            # Git ignore rules
├── .nojekyll             # Tells GitHub Pages to serve files directly
└── README.md             # Project docs & deployment instructions
```

## Upload Each File to GitHub & Host on GitHub Pages

### Option A: Upload via GitHub Web UI (No Command Line Needed)
1. Create a new public repository on [GitHub](https://github.com/new) (e.g. `weather-forecast`).
2. Click **Add file → Upload files** (or **uploading an existing file** on an empty repo).
3. Drag and drop the contents of this folder (`index.html`, `README.md`, `.nojekyll`, `.gitignore`, and the `css/` and `js/` folders — preserving the `css/` and `js/` folder paths).
4. Click **Commit changes**.
5. Go to **Settings → Pages** in your repository:
   - Under **Build and deployment → Source**, choose **Deploy from a branch**.
   - Select **Branch: `main`** and folder **`/ (root)`**, then click **Save**.
6. Wait ~1 minute and refresh **Settings → Pages** — your live website URL (`https://<your-username>.github.io/weather-forecast/`) will appear at the top!

### Option B: Push via Git CLI
```bash
git remote add origin https://github.com/<your-username>/weather-forecast.git
git push -u origin main
```
Then enable **GitHub Pages** under **Settings → Pages** (`main` branch, `/ (root)`).
