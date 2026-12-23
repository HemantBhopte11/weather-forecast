/* ==========================================================================
   SkyPulse — WMO Weather Codes, Custom SVG Icons & Metric Helpers
   ========================================================================== */

const WMO_WEATHER_CODES = {
  0: { label: 'Clear Sky', theme: 'clear', icon: 'sun' },
  1: { label: 'Mainly Clear', theme: 'clear', icon: 'partly' },
  2: { label: 'Partly Cloudy', theme: 'cloudy', icon: 'partly' },
  3: { label: 'Overcast', theme: 'cloudy', icon: 'cloud' },
  45: { label: 'Foggy', theme: 'fog', icon: 'fog' },
  48: { label: 'Rime Fog', theme: 'fog', icon: 'fog' },
  51: { label: 'Light Drizzle', theme: 'rain', icon: 'drizzle' },
  53: { label: 'Moderate Drizzle', theme: 'rain', icon: 'drizzle' },
  55: { label: 'Dense Drizzle', theme: 'rain', icon: 'drizzle' },
  56: { label: 'Freezing Drizzle', theme: 'snow', icon: 'drizzle' },
  57: { label: 'Dense Freezing Drizzle', theme: 'snow', icon: 'drizzle' },
  61: { label: 'Slight Rain', theme: 'rain', icon: 'rain' },
  63: { label: 'Moderate Rain', theme: 'rain', icon: 'rain' },
  65: { label: 'Heavy Rain', theme: 'rain', icon: 'rain' },
  66: { label: 'Freezing Rain', theme: 'snow', icon: 'rain' },
  67: { label: 'Heavy Freezing Rain', theme: 'snow', icon: 'rain' },
  71: { label: 'Slight Snow', theme: 'snow', icon: 'snow' },
  73: { label: 'Moderate Snow', theme: 'snow', icon: 'snow' },
  75: { label: 'Heavy Snow', theme: 'snow', icon: 'snow' },
  77: { label: 'Snow Grains', theme: 'snow', icon: 'snow' },
  80: { label: 'Rain Showers', theme: 'rain', icon: 'rain' },
  81: { label: 'Moderate Showers', theme: 'rain', icon: 'rain' },
  82: { label: 'Violent Showers', theme: 'storm', icon: 'rain' },
  85: { label: 'Snow Showers', theme: 'snow', icon: 'snow' },
  86: { label: 'Heavy Snow Showers', theme: 'snow', icon: 'snow' },
  95: { label: 'Thunderstorm', theme: 'storm', icon: 'storm' },
  96: { label: 'Storm with Hail', theme: 'storm', icon: 'storm' },
  99: { label: 'Severe Thunderstorm', theme: 'storm', icon: 'storm' },
};

function getWeatherIconSvg(iconKey, isDay = true, sizeClass = 'w-full h-full') {
  const icons = {
    sun: isDay
      ? `<svg class="${sizeClass}" viewBox="0 0 64 64" fill="none">
           <circle cx="32" cy="32" r="13" fill="#FDE047" />
           <g stroke="#FACC15" stroke-width="3.2" stroke-linecap="round">
             <line x1="32" y1="7" x2="32" y2="13" />
             <line x1="32" y1="51" x2="32" y2="57" />
             <line x1="7" y1="32" x2="13" y2="32" />
             <line x1="51" y1="32" x2="57" y2="32" />
             <line x1="14.3" y1="14.3" x2="18.6" y2="18.6" />
             <line x1="45.4" y1="45.4" x2="49.7" y2="49.7" />
             <line x1="49.7" y1="14.3" x2="45.4" y2="18.6" />
             <line x1="18.6" y1="45.4" x2="14.3" y2="49.7" />
           </g>
         </svg>`
      : `<svg class="${sizeClass}" viewBox="0 0 64 64" fill="none">
           <path d="M41.5 14.5A17.5 17.5 0 1 0 50.5 43a15 15 0 0 1-9-28.5Z" fill="#E0E7FF" />
           <circle cx="48" cy="18" r="2" fill="#FDE047" />
           <circle cx="53" cy="28" r="1.4" fill="#FDE047" opacity="0.8" />
         </svg>`,

    partly: isDay
      ? `<svg class="${sizeClass}" viewBox="0 0 64 64" fill="none">
           <circle cx="24" cy="24" r="10" fill="#FDE047" />
           <g stroke="#FACC15" stroke-width="2.6" stroke-linecap="round">
             <line x1="24" y1="8" x2="24" y2="11" />
             <line x1="8" y1="24" x2="11" y2="24" />
             <line x1="12.7" y1="12.7" x2="15" y2="15" />
             <line x1="35.3" y1="12.7" x2="33" y2="15" />
           </g>
           <path d="M21 47h24a9 9 0 0 0 1.4-17.9A12.5 12.5 0 0 0 22 31a8.2 8.2 0 0 0-1 16Z" fill="#F8FAFC" />
         </svg>`
      : `<svg class="${sizeClass}" viewBox="0 0 64 64" fill="none">
           <path d="M26 12a12 12 0 1 0 8.5 20.5A10 10 0 0 1 26 12Z" fill="#C7D2FE" />
           <path d="M20 47h25a9 9 0 0 0 1.2-17.9A12.5 12.5 0 0 0 22 31a8.2 8.2 0 0 0-2 16Z" fill="#E2E8F0" />
         </svg>`,

    cloud: `<svg class="${sizeClass}" viewBox="0 0 64 64" fill="none">
              <path d="M18 46h28a10 10 0 0 0 1.6-19.86A14 14 0 0 0 20 28a9.5 9.5 0 0 0-2 18Z" fill="#E2E8F0" />
              <path d="M14 48h23a7 7 0 0 0 1-13.9A9.5 9.5 0 0 0 19.5 35 6.5 6.5 0 0 0 14 48Z" fill="#CBD5E1" opacity="0.7" />
            </svg>`,

    fog: `<svg class="${sizeClass}" viewBox="0 0 64 64" fill="none">
            <path d="M18 35h28a8.5 8.5 0 0 0 1.2-16.9A12 12 0 0 0 23 19.5a8 8 0 0 0-5 15.5Z" fill="#CBD5E1" />
            <g stroke="#E2E8F0" stroke-width="3" stroke-linecap="round" opacity="0.85">
              <line x1="13" y1="42" x2="51" y2="42" />
              <line x1="18" y1="49" x2="46" y2="49" />
            </g>
          </svg>`,

    drizzle: `<svg class="${sizeClass}" viewBox="0 0 64 64" fill="none">
                <path d="M18 38h28a9 9 0 0 0 1.3-17.9A12.5 12.5 0 0 0 22 22a8.5 8.5 0 0 0-4 16Z" fill="#E2E8F0" />
                <g stroke="#7DD3FC" stroke-width="2.8" stroke-linecap="round">
                  <line x1="23" y1="44" x2="21" y2="49" />
                  <line x1="33" y1="44" x2="31" y2="49" />
                  <line x1="43" y1="44" x2="41" y2="49" />
                </g>
              </svg>`,

    rain: `<svg class="${sizeClass}" viewBox="0 0 64 64" fill="none">
             <path d="M17 37h30a9 9 0 0 0 1.4-17.9A13 13 0 0 0 22 21a8.5 8.5 0 0 0-5 16Z" fill="#CBD5E1" />
             <g stroke="#38BDF8" stroke-width="3" stroke-linecap="round">
               <line x1="22" y1="43" x2="18" y2="53" />
               <line x1="33" y1="43" x2="29" y2="53" />
               <line x1="44" y1="43" x2="40" y2="53" />
             </g>
           </svg>`,

    snow: `<svg class="${sizeClass}" viewBox="0 0 64 64" fill="none">
             <path d="M18 37h28a9 9 0 0 0 1.3-17.9A12.5 12.5 0 0 0 22 21a8.5 8.5 0 0 0-4 16Z" fill="#F1F5F9" />
             <g fill="#E0F2FE">
               <circle cx="22" cy="46" r="2.6" />
               <circle cx="32" cy="51" r="2.6" />
               <circle cx="42" cy="46" r="2.6" />
               <circle cx="27" cy="56" r="2" />
               <circle cx="38" cy="56" r="2" />
             </g>
           </svg>`,

    storm: `<svg class="${sizeClass}" viewBox="0 0 64 64" fill="none">
              <path d="M17 36h30a9 9 0 0 0 1.4-17.9A13 13 0 0 0 22 20a8.5 8.5 0 0 0-5 16Z" fill="#94A3B8" />
              <polygon points="34,36 25,48 32,48 29,58 41,44 34,44" fill="#FACC15" />
            </svg>`,
  };

  return icons[iconKey] || icons.cloud;
}

function getWeatherMeta(code, isDay = true) {
  const entry = WMO_WEATHER_CODES[code] || { label: 'Cloudy', theme: 'cloudy', icon: 'cloud' };
  let themeClass = entry.theme;
  if (entry.theme === 'clear') {
    themeClass = isDay ? 'clear-day' : 'clear-night';
  }
  return {
    label: entry.label,
    themeClass,
    iconKey: entry.icon,
    svg: getWeatherIconSvg(entry.icon, isDay),
  };
}

function getUvInfo(uv) {
  const value = Number(uv) || 0;
  const percent = Math.min(100, Math.round((value / 11) * 100));
  if (value < 3) {
    return { level: 'Low', badgeClass: 'bg-emerald-400/20 text-emerald-200', percent, advice: 'Minimal sun protection required.' };
  }
  if (value < 6) {
    return { level: 'Moderate', badgeClass: 'bg-amber-400/20 text-amber-200', percent, advice: 'Wear sunglasses and SPF 30+ outdoors.' };
  }
  if (value < 8) {
    return { level: 'High', badgeClass: 'bg-orange-400/25 text-orange-200', percent, advice: 'Seek shade around midday; apply sunscreen.' };
  }
  if (value < 11) {
    return { level: 'Very High', badgeClass: 'bg-rose-500/25 text-rose-200', percent, advice: 'Extra sun protection needed; avoid peak sun.' };
  }
  return { level: 'Extreme', badgeClass: 'bg-fuchsia-500/25 text-fuchsia-200', percent, advice: 'Avoid direct sunlight during midday hours.' };
}

function getAqiInfo(aqi) {
  if (aqi === null || aqi === undefined || Number.isNaN(Number(aqi))) {
    return { level: 'N/A', badgeClass: 'bg-white/15 text-white/75', advice: 'Air quality telemetry unavailable for this station.' };
  }
  const value = Number(aqi);
  if (value <= 50) {
    return { level: 'Good', badgeClass: 'bg-emerald-400/20 text-emerald-200', advice: 'Clean air; ideal for outdoor activities.' };
  }
  if (value <= 100) {
    return { level: 'Moderate', badgeClass: 'bg-amber-400/20 text-amber-200', advice: 'Acceptable air quality for most people.' };
  }
  if (value <= 150) {
    return { level: 'Sensitive', badgeClass: 'bg-orange-400/25 text-orange-200', advice: 'Sensitive groups should limit prolonged exertion.' };
  }
  if (value <= 200) {
    return { level: 'Unhealthy', badgeClass: 'bg-rose-500/25 text-rose-200', advice: 'Reduce strenuous outdoor exercise.' };
  }
  return { level: 'Very Unhealthy', badgeClass: 'bg-purple-500/30 text-purple-200', advice: 'Avoid prolonged outdoor exposure.' };
}

function getCompassDirection(deg) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const idx = Math.round(((Number(deg) || 0) % 360) / 22.5) % 16;
  return dirs[idx];
}

function getHumidityComfort(humidity) {
  const val = Number(humidity) || 0;
  if (val < 30) return { label: 'Dry', badgeClass: 'bg-amber-400/20 text-amber-200' };
  if (val <= 60) return { label: 'Comfortable', badgeClass: 'bg-emerald-400/20 text-emerald-200' };
  if (val <= 78) return { label: 'Humid', badgeClass: 'bg-sky-400/20 text-sky-200' };
  return { label: 'Muggy', badgeClass: 'bg-indigo-400/25 text-indigo-200' };
}
