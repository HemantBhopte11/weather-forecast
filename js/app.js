/* ==========================================================================
   SkyPulse — Main Application Logic
   Powered by Open-Meteo Forecast, Geocoding & Air Quality APIs (no API key)
   ========================================================================== */

(() => {
  const STORAGE_KEYS = {
    savedCities: 'skypulse_saved_cities_v1',
    tempUnit: 'skypulse_temp_unit_v1',
    windUnit: 'skypulse_wind_unit_v1',
    lastLocation: 'skypulse_last_location_v1',
  };

  const DEFAULT_SAVED_CITIES = [
    { name: 'London', region: 'United Kingdom', lat: 51.5072, lon: -0.1276 },
    { name: 'Tokyo', region: 'Japan', lat: 35.6762, lon: 139.6503 },
    { name: 'New York', region: 'United States', lat: 40.7128, lon: -74.006 },
    { name: 'Mumbai', region: 'India', lat: 19.076, lon: 72.8777 },
    { name: 'Paris', region: 'France', lat: 48.8566, lon: 2.3522 },
  ];

  // Fallback demo forecast in case the user previews offline
  const DEMO_DATA = {
    location: { name: 'San Francisco', region: 'California, United States', lat: 37.7749, lon: -122.4194 },
    isDemo: true,
    weather: {
      timezone: 'America/Los_Angeles',
      current: {
        time: '2026-12-23T14:30',
        temperature_2m: 17.4,
        relative_humidity_2m: 62,
        apparent_temperature: 16.8,
        is_day: 1,
        precipitation: 0,
        weather_code: 1,
        surface_pressure: 1018.4,
        wind_speed_10m: 16.2,
        wind_direction_10m: 285,
        wind_gusts_10m: 24.5,
      },
      hourly: {
        time: Array.from({ length: 24 }, (_, idx) => {
          const hour = (14 + idx) % 24;
          const day = 14 + idx >= 24 ? 24 : 23;
          return `2026-12-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:00`;
        }),
        temperature_2m: [17.4, 18.0, 17.6, 16.2, 14.8, 13.5, 12.6, 12.0, 11.4, 11.1, 10.8, 10.6, 10.5, 10.8, 11.2, 11.8, 12.9, 14.1, 15.3, 16.5, 17.6, 18.2, 18.1, 17.4],
        precipitation_probability: [5, 5, 10, 10, 15, 20, 15, 10, 10, 5, 5, 5, 5, 10, 10, 15, 10, 5, 5, 0, 0, 5, 5, 10],
        weather_code: [1, 1, 2, 2, 3, 3, 2, 1, 0, 0, 0, 0, 1, 1, 2, 2, 1, 1, 0, 0, 0, 1, 1, 2],
        is_day: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1],
        visibility: Array(24).fill(16000),
        dew_point_2m: Array(24).fill(9.8),
      },
      daily: {
        time: ['2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29'],
        weather_code: [1, 2, 61, 63, 2, 1, 0],
        temperature_2m_max: [18.2, 17.4, 15.1, 14.5, 16.0, 17.8, 19.1],
        temperature_2m_min: [10.5, 10.1, 9.4, 8.9, 9.7, 10.2, 11.0],
        sunrise: Array(7).fill('2026-12-23T07:21'),
        sunset: Array(7).fill('2026-12-23T16:56'),
        uv_index_max: [3.4, 3.0, 1.8, 2.1, 3.6, 4.1, 4.4],
        precipitation_probability_max: [15, 25, 75, 80, 20, 10, 5],
      },
    },
    airQuality: { current: { us_aqi: 34, pm2_5: 7.4, pm10: 14.2 } },
  };

  // Application State
  const state = {
    tempUnit: loadStorage(STORAGE_KEYS.tempUnit, 'C'),
    windUnit: loadStorage(STORAGE_KEYS.windUnit, 'kmh'),
    savedCities: loadStorage(STORAGE_KEYS.savedCities, DEFAULT_SAVED_CITIES),
    currentLocation: loadStorage(STORAGE_KEYS.lastLocation, DEFAULT_SAVED_CITIES[0]),
    weatherData: null,
    airQualityData: null,
    isDemo: false,
    searchResults: [],
    activeResultIndex: -1,
    searchTimer: null,
  };

  // DOM References
  const el = {
    searchForm: document.getElementById('city-search-form'),
    searchInput: document.getElementById('city-search-input'),
    clearSearchBtn: document.getElementById('clear-search-btn'),
    searchDropdown: document.getElementById('search-dropdown'),
    geoBtn: document.getElementById('geo-btn'),
    unitCBtn: document.getElementById('unit-c-btn'),
    unitFBtn: document.getElementById('unit-f-btn'),
    windKmhBtn: document.getElementById('wind-kmh-btn'),
    windMphBtn: document.getElementById('wind-mph-btn'),
    refreshBtn: document.getElementById('refresh-btn'),
    refreshBtnMobile: document.getElementById('refresh-btn-mobile'),
    pinCityBtn: document.getElementById('pin-city-btn'),
    pinCityLabel: document.getElementById('pin-city-label'),
    savedCitiesList: document.getElementById('saved-cities-list'),
    statusBanner: document.getElementById('status-banner'),
    statusMessage: document.getElementById('status-message'),
    statusActions: document.getElementById('status-actions'),
    loadingSkeleton: document.getElementById('loading-skeleton'),
    dashboardContent: document.getElementById('dashboard-content'),
    currentCity: document.getElementById('current-city'),
    currentRegion: document.getElementById('current-region'),
    currentDatetime: document.getElementById('current-datetime'),
    demoBadge: document.getElementById('demo-badge'),
    currentIcon: document.getElementById('current-icon'),
    currentTemp: document.getElementById('current-temp'),
    currentUnitLabel: document.getElementById('current-unit-label'),
    currentCondition: document.getElementById('current-condition'),
    feelsLike: document.getElementById('feels-like'),
    todayHighLow: document.getElementById('today-high-low'),
    heroPrecip: document.getElementById('hero-precip'),
    heroWind: document.getElementById('hero-wind'),
    heroHumidity: document.getElementById('hero-humidity'),
    hourlyChartSvg: document.getElementById('hourly-chart-svg'),
    hourlyList: document.getElementById('hourly-list'),
    hourlyScrollLeft: document.getElementById('hourly-scroll-left'),
    hourlyScrollRight: document.getElementById('hourly-scroll-right'),
    dailyList: document.getElementById('daily-list'),
    metricUvValue: document.getElementById('metric-uv-value'),
    metricUvBadge: document.getElementById('metric-uv-badge'),
    metricUvBar: document.getElementById('metric-uv-bar'),
    metricUvAdvice: document.getElementById('metric-uv-advice'),
    metricAqiValue: document.getElementById('metric-aqi-value'),
    metricAqiBadge: document.getElementById('metric-aqi-badge'),
    metricAqiDetails: document.getElementById('metric-aqi-details'),
    metricAqiAdvice: document.getElementById('metric-aqi-advice'),
    metricWindSpeed: document.getElementById('metric-wind-speed'),
    metricWindGusts: document.getElementById('metric-wind-gusts'),
    metricWindDir: document.getElementById('metric-wind-dir'),
    windCompassArrow: document.getElementById('wind-compass-arrow'),
    metricHumidityValue: document.getElementById('metric-humidity-value'),
    metricHumidityBadge: document.getElementById('metric-humidity-badge'),
    metricDewpoint: document.getElementById('metric-dewpoint'),
    metricHumidityBar: document.getElementById('metric-humidity-bar'),
    sunArcSvg: document.getElementById('sun-arc-svg'),
    metricSunrise: document.getElementById('metric-sunrise'),
    metricSunset: document.getElementById('metric-sunset'),
    metricDaylight: document.getElementById('metric-daylight'),
    metricVisibility: document.getElementById('metric-visibility'),
    metricPressure: document.getElementById('metric-pressure'),
    lastUpdated: document.getElementById('last-updated'),
  };

  // Storage Helpers
  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota / privacy mode storage errors
    }
  }

  // Formatting & Escaping Helpers
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function convertTemp(celsius) {
    const num = Number(celsius);
    if (Number.isNaN(num)) return 0;
    return state.tempUnit === 'F' ? Math.round((num * 9) / 5 + 32) : Math.round(num);
  }

  function formatTemp(celsius) {
    return `${convertTemp(celsius)}°`;
  }

  function formatWind(kmh) {
    const num = Number(kmh) || 0;
    if (state.windUnit === 'mph') {
      return `${Math.round(num * 0.621371)} mph`;
    }
    return `${Math.round(num)} km/h`;
  }

  function formatVisibility(meters) {
    const val = Number(meters) || 0;
    if (state.windUnit === 'mph') {
      return `${(val / 1609.34).toFixed(1)} mi`;
    }
    return `${(val / 1000).toFixed(1)} km`;
  }

  function formatClockTime(isoTime) {
    if (!isoTime || !isoTime.includes('T')) return '--:--';
    return isoTime.split('T')[1].slice(0, 5);
  }

  function toMinutesSinceMidnight(isoTime) {
    const hhmm = formatClockTime(isoTime);
    const [h, m] = hhmm.split(':').map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  }

  function formatLocationClock(timezone) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());
    } catch {
      return new Date().toLocaleString();
    }
  }

  // UI Banner & Loading Controls
  function showLoading(isLoading) {
    el.loadingSkeleton.classList.toggle('hidden', !isLoading);
    if (isLoading) {
      el.dashboardContent.classList.add('hidden');
      el.dashboardContent.classList.remove('grid');
    } else {
      el.dashboardContent.classList.remove('hidden');
      el.dashboardContent.classList.add('grid');
    }
  }

  function showStatusBanner(message, actions = []) {
    el.statusMessage.textContent = message;
    el.statusActions.innerHTML = '';

    const allActions = [
      ...actions,
      { label: 'Dismiss', primary: false, onClick: hideStatusBanner },
    ];

    allActions.forEach(({ label, onClick, primary }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.className = primary
        ? 'rounded-xl bg-white/25 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/35'
        : 'rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/85 transition hover:bg-white/20';
      btn.addEventListener('click', onClick);
      el.statusActions.appendChild(btn);
    });

    el.statusBanner.classList.remove('hidden');
    el.statusBanner.classList.add('flex');
  }

  function hideStatusBanner() {
    el.statusBanner.classList.add('hidden');
    el.statusBanner.classList.remove('flex');
  }

  // Data Fetching (Open-Meteo)
  async function loadWeatherForLocation(location) {
    state.currentLocation = location;
    saveStorage(STORAGE_KEYS.lastLocation, location);
    renderSavedCities();
    hideStatusBanner();
    showLoading(true);

    const { lat, lon } = location;
    const forecastUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m` +
      `&hourly=temperature_2m,precipitation_probability,weather_code,is_day,visibility,dew_point_2m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max` +
      `&timezone=auto&forecast_days=7`;

    const aqiUrl =
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}` +
      `&current=us_aqi,pm10,pm2_5&timezone=auto`;

    try {
      const [weatherRes, aqiRes] = await Promise.allSettled([
        fetch(forecastUrl),
        fetch(aqiUrl),
      ]);

      if (weatherRes.status !== 'fulfilled' || !weatherRes.value.ok) {
        throw new Error('Unable to reach weather forecast service.');
      }

      const weatherJson = await weatherRes.value.json();
      let aqiJson = null;
      if (aqiRes.status === 'fulfilled' && aqiRes.value.ok) {
        aqiJson = await aqiRes.value.json();
      }

      state.weatherData = weatherJson;
      state.airQualityData = aqiJson;
      state.isDemo = false;

      showLoading(false);
      renderAll();
    } catch (err) {
      showLoading(false);
      showStatusBanner(
        `${err.message || 'Failed to fetch live weather.'} Check your internet connection or try a sample preview.`,
        [
          { label: 'Retry', primary: true, onClick: () => loadWeatherForLocation(location) },
          { label: 'Load Demo Forecast', primary: false, onClick: loadDemoData },
        ]
      );
    }
  }

  function loadDemoData() {
    state.currentLocation = DEMO_DATA.location;
    state.weatherData = DEMO_DATA.weather;
    state.airQualityData = DEMO_DATA.airQuality;
    state.isDemo = true;
    showLoading(false);
    hideStatusBanner();
    renderAll();
  }

  // City Search & Autocomplete
  async function searchCities(query) {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      closeSearchDropdown();
      return;
    }

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=6&language=en&format=json`;
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      state.searchResults = (data.results || []).map((item) => ({
        name: item.name,
        region: [item.admin1, item.country].filter(Boolean).join(', '),
        lat: item.latitude,
        lon: item.longitude,
        countryCode: item.country_code || '',
      }));
      state.activeResultIndex = -1;
      renderSearchDropdown();
    } catch {
      closeSearchDropdown();
    }
  }

  function renderSearchDropdown() {
    const results = state.searchResults;
    el.searchDropdown.innerHTML = '';

    if (!results.length) {
      const empty = document.createElement('li');
      empty.className = 'px-3.5 py-2.5 text-xs text-white/60';
      empty.textContent = 'No matching cities found. Try another spelling.';
      el.searchDropdown.appendChild(empty);
      el.searchDropdown.classList.remove('hidden');
      el.searchInput.setAttribute('aria-expanded', 'true');
      return;
    }

    results.forEach((loc, index) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(index === state.activeResultIndex));

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
        index === state.activeResultIndex ? 'bg-white/20 text-white' : 'text-white/85 hover:bg-white/10'
      }`;
      btn.innerHTML = `
        <span class="truncate font-semibold">${escapeHtml(loc.name)}</span>
        <span class="ml-3 shrink-0 text-xs text-white/60">${escapeHtml(loc.region)}</span>
      `;
      btn.addEventListener('click', () => selectSearchResult(loc));
      li.appendChild(btn);
      el.searchDropdown.appendChild(li);
    });

    el.searchDropdown.classList.remove('hidden');
    el.searchInput.setAttribute('aria-expanded', 'true');
  }

  function closeSearchDropdown() {
    el.searchDropdown.classList.add('hidden');
    el.searchInput.setAttribute('aria-expanded', 'false');
    state.activeResultIndex = -1;
  }

  function selectSearchResult(loc) {
    el.searchInput.value = '';
    el.clearSearchBtn.classList.add('hidden');
    closeSearchDropdown();
    loadWeatherForLocation(loc);
  }

  // Geolocation
  function handleGeolocation() {
    if (!navigator.geolocation) {
      showStatusBanner('Geolocation is not supported by your browser.');
      return;
    }

    el.geoBtn.disabled = true;
    el.geoBtn.classList.add('opacity-60');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        let name = 'Current Location';
        let region = `${lat}°, ${lon}°`;

        try {
          const revRes = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
          );
          if (revRes.ok) {
            const rev = await revRes.json();
            name = rev.city || rev.locality || rev.principalSubdivision || name;
            region = [rev.principalSubdivision, rev.countryName].filter(Boolean).join(', ') || region;
          }
        } catch {
          // Keep coordinate label fallback
        }

        el.geoBtn.disabled = false;
        el.geoBtn.classList.remove('opacity-60');
        loadWeatherForLocation({ name, region, lat, lon });
      },
      (err) => {
        el.geoBtn.disabled = false;
        el.geoBtn.classList.remove('opacity-60');
        const msg =
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied. Search for a city above instead.'
            : 'Unable to determine your current location.';
        showStatusBanner(msg);
      },
      { timeout: 10000 }
    );
  }

  // Saved Cities
  function isLocationSaved(loc) {
    return state.savedCities.some(
      (c) => Math.abs(c.lat - loc.lat) < 0.05 && Math.abs(c.lon - loc.lon) < 0.05
    );
  }

  function togglePinCurrentCity() {
    const loc = state.currentLocation;
    if (isLocationSaved(loc)) {
      state.savedCities = state.savedCities.filter(
        (c) => !(Math.abs(c.lat - loc.lat) < 0.05 && Math.abs(c.lon - loc.lon) < 0.05)
      );
    } else {
      state.savedCities = [loc, ...state.savedCities].slice(0, 8);
    }
    saveStorage(STORAGE_KEYS.savedCities, state.savedCities);
    renderSavedCities();
  }

  function renderSavedCities() {
    const saved = isLocationSaved(state.currentLocation);
    el.pinCityLabel.textContent = saved ? 'Saved' : 'Save City';
    el.pinCityBtn.classList.toggle('bg-amber-400/25', saved);
    el.pinCityBtn.classList.toggle('ring-amber-300/40', saved);

    el.savedCitiesList.innerHTML = '';
    state.savedCities.forEach((city) => {
      const isActive =
        Math.abs(city.lat - state.currentLocation.lat) < 0.05 &&
        Math.abs(city.lon - state.currentLocation.lon) < 0.05;

      const wrapper = document.createElement('div');
      wrapper.className = `inline-flex items-center gap-1 rounded-full pl-3 pr-1.5 py-1 text-xs font-semibold backdrop-blur-md transition ${
        isActive
          ? 'bg-white/25 text-white ring-1 ring-white/40'
          : 'bg-white/10 text-white/80 ring-1 ring-white/15 hover:bg-white/20 hover:text-white'
      }`;

      const selectBtn = document.createElement('button');
      selectBtn.type = 'button';
      selectBtn.textContent = city.name;
      selectBtn.className = 'focus:outline-none';
      selectBtn.addEventListener('click', () => loadWeatherForLocation(city));

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.innerHTML = '&times;';
      removeBtn.title = `Remove ${city.name}`;
      removeBtn.setAttribute('aria-label', `Remove ${city.name}`);
      removeBtn.className = 'ml-0.5 flex h-4 w-4 items-center justify-center rounded-full text-white/60 transition hover:bg-white/20 hover:text-white';
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.savedCities = state.savedCities.filter((c) => c !== city);
        saveStorage(STORAGE_KEYS.savedCities, state.savedCities);
        renderSavedCities();
      });

      wrapper.appendChild(selectBtn);
      wrapper.appendChild(removeBtn);
      el.savedCitiesList.appendChild(wrapper);
    });
  }

  // Render Dashboard Sections
  function renderAll() {
    if (!state.weatherData) return;
    renderCurrentHero();
    renderHourlyForecast();
    renderDailyForecast();
    renderAtmosphericMetrics();
    renderSolarArc();
    updateUnitButtonStates();

    el.lastUpdated.textContent = state.isDemo
      ? 'Showing offline sample data'
      : `Updated ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }

  function renderCurrentHero() {
    const { current, daily, hourly, timezone } = state.weatherData;
    const isDay = Boolean(current.is_day);
    const meta = getWeatherMeta(current.weather_code, isDay);

    document.body.dataset.theme = meta.themeClass;

    el.currentCity.textContent = state.currentLocation.name;
    el.currentRegion.textContent = state.currentLocation.region || `${state.currentLocation.lat.toFixed(2)}, ${state.currentLocation.lon.toFixed(2)}`;
    el.currentDatetime.textContent = state.isDemo
      ? 'Sample Forecast · Demo Mode'
      : `${formatLocationClock(timezone)} (${timezone})`;
    el.demoBadge.classList.toggle('hidden', !state.isDemo);

    el.currentIcon.innerHTML = meta.svg;
    el.currentTemp.textContent = convertTemp(current.temperature_2m);
    el.currentUnitLabel.textContent = `°${state.tempUnit}`;
    el.currentCondition.textContent = meta.label;
    el.feelsLike.textContent = `Feels like ${formatTemp(current.apparent_temperature)}`;

    const high = daily?.temperature_2m_max?.[0];
    const low = daily?.temperature_2m_min?.[0];
    el.todayHighLow.textContent = high !== undefined ? `H: ${formatTemp(high)} · L: ${formatTemp(low)}` : '';

    const currentHourPrefix = current.time.slice(0, 13);
    const hourIdx = Math.max(0, hourly.time.findIndex((t) => t.startsWith(currentHourPrefix)));
    const precipProb = hourly.precipitation_probability?.[hourIdx] ?? 0;

    el.heroPrecip.textContent = `${precipProb}%`;
    el.heroWind.textContent = formatWind(current.wind_speed_10m);
    el.heroHumidity.textContent = `${Math.round(current.relative_humidity_2m)}%`;
  }

  function getUpcoming24Hours() {
    const { current, hourly } = state.weatherData;
    const currentPrefix = current.time.slice(0, 13);
    let startIndex = hourly.time.findIndex((t) => t.startsWith(currentPrefix));
    if (startIndex < 0) startIndex = 0;

    const slice = [];
    const endIndex = Math.min(hourly.time.length, startIndex + 24);
    for (let i = startIndex; i < endIndex; i++) {
      slice.push({
        time: hourly.time[i],
        tempC: hourly.temperature_2m[i],
        precip: hourly.precipitation_probability?.[i] ?? 0,
        code: hourly.weather_code[i],
        isDay: Boolean(hourly.is_day?.[i] ?? 1),
        isNow: i === startIndex,
      });
    }
    return slice;
  }

  function renderHourlyForecast() {
    const hours = getUpcoming24Hours();
    renderHourlyChart(hours);

    el.hourlyList.innerHTML = '';
    hours.forEach((h) => {
      const meta = getWeatherMeta(h.code, h.isDay);
      const card = document.createElement('div');
      card.className = `flex w-20 shrink-0 flex-col items-center justify-between rounded-2xl px-2.5 py-3 text-center transition ${
        h.isNow
          ? 'bg-white/25 ring-1 ring-white/40 shadow-lg'
          : 'bg-white/10 ring-1 ring-white/10 hover:bg-white/15'
      }`;

      card.innerHTML = `
        <span class="text-xs font-semibold ${h.isNow ? 'text-white' : 'text-white/70'}">${h.isNow ? 'Now' : formatClockTime(h.time)}</span>
        <div class="my-2 h-9 w-9">${getWeatherIconSvg(meta.iconKey, h.isDay)}</div>
        <span class="font-mono text-sm font-bold text-white">${formatTemp(h.tempC)}</span>
        <span class="mt-1 text-[11px] font-medium text-sky-200/90">${h.precip > 0 ? `${h.precip}%` : '·'}</span>
      `;
      el.hourlyList.appendChild(card);
    });
  }

  function renderHourlyChart(hours) {
    if (!hours.length) return;
    const width = 600;
    const height = 110;
    const padX = 22;
    const padTop = 26;
    const padBottom = 22;

    const temps = hours.map((h) => convertTemp(h.tempC));
    const minT = Math.min(...temps);
    const maxT = Math.max(...temps);
    const range = Math.max(1, maxT - minT);

    const points = hours.map((h, i) => {
      const x = padX + (i / Math.max(1, hours.length - 1)) * (width - padX * 2);
      const y = height - padBottom - ((temps[i] - minT) / range) * (height - padTop - padBottom);
      return { x, y, temp: temps[i], label: i === 0 ? 'Now' : formatClockTime(h.time) };
    });

    // Build smooth cubic Bezier curve
    let linePath = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const midX = ((p0.x + p1.x) / 2).toFixed(1);
      linePath += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }

    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height} L ${points[0].x.toFixed(1)} ${height} Z`;

    const markers = points
      .filter((_, idx) => idx % 4 === 0 || idx === points.length - 1)
      .map(
        (p) => `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="#7DD3FC" stroke="#0F172A" stroke-width="1.5" />
          <text x="${p.x.toFixed(1)}" y="${(p.y - 10).toFixed(1)}" text-anchor="middle" fill="#FFFFFF" font-size="10.5" font-weight="700" font-family="JetBrains Mono, monospace">${p.temp}°</text>
          <text x="${p.x.toFixed(1)}" y="${(height - 4).toFixed(1)}" text-anchor="middle" fill="rgba(255,255,255,0.6)" font-size="9.5" font-family="Plus Jakarta Sans, sans-serif">${p.label}</text>
        `
      )
      .join('');

    el.hourlyChartSvg.innerHTML = `
      <defs>
        <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.0" />
        </linearGradient>
      </defs>
      <path d="${areaPath}" fill="url(#tempAreaGrad)" />
      <path d="${linePath}" fill="none" stroke="#7DD3FC" stroke-width="2.6" stroke-linecap="round" />
      ${markers}
    `;
  }

  function renderDailyForecast() {
    const { daily } = state.weatherData;
    el.dailyList.innerHTML = '';

    const weekMin = Math.min(...daily.temperature_2m_min);
    const weekMax = Math.max(...daily.temperature_2m_max);
    const span = Math.max(1, weekMax - weekMin);

    daily.time.forEach((dateStr, idx) => {
      const dateObj = new Date(`${dateStr}T12:00:00`);
      const dayName = idx === 0
        ? 'Today'
        : dateObj.toLocaleDateString('en-US', { weekday: 'short' });

      const meta = getWeatherMeta(daily.weather_code[idx], true);
      const minC = daily.temperature_2m_min[idx];
      const maxC = daily.temperature_2m_max[idx];
      const precip = daily.precipitation_probability_max?.[idx] ?? 0;

      const leftPct = ((minC - weekMin) / span) * 100;
      const widthPct = Math.max(8, ((maxC - minC) / span) * 100);

      const row = document.createElement('div');
      row.className = 'grid grid-cols-12 items-center gap-2 py-3 text-sm';
      row.innerHTML = `
        <div class="col-span-3 font-semibold ${idx === 0 ? 'text-white' : 'text-white/85'}">${dayName}</div>
        <div class="col-span-3 flex items-center gap-2">
          <div class="h-7 w-7 shrink-0">${getWeatherIconSvg(meta.iconKey, true)}</div>
          <span class="truncate text-xs font-medium text-sky-200">${precip >= 15 ? `${precip}%` : ''}</span>
        </div>
        <div class="col-span-6 flex items-center gap-2.5">
          <span class="w-8 text-right font-mono text-xs font-semibold text-white/65">${formatTemp(minC)}</span>
          <div class="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/15">
            <div class="absolute top-0 h-full rounded-full bg-gradient-to-r from-sky-300 via-amber-300 to-orange-400" style="left: ${leftPct.toFixed(1)}%; width: ${widthPct.toFixed(1)}%"></div>
          </div>
          <span class="w-8 font-mono text-xs font-bold text-white">${formatTemp(maxC)}</span>
        </div>
      `;
      el.dailyList.appendChild(row);
    });
  }

  function renderAtmosphericMetrics() {
    const { current, daily, hourly } = state.weatherData;

    // UV Index
    const uvMax = daily.uv_index_max?.[0] ?? 0;
    const uvInfo = getUvInfo(uvMax);
    el.metricUvValue.textContent = Number(uvMax).toFixed(1);
    el.metricUvBadge.textContent = uvInfo.level;
    el.metricUvBadge.className = `rounded-full px-2.5 py-0.5 text-xs font-bold ${uvInfo.badgeClass}`;
    el.metricUvBar.style.width = `${uvInfo.percent}%`;
    el.metricUvAdvice.textContent = uvInfo.advice;

    // Air Quality
    const aqiCurrent = state.airQualityData?.current;
    const aqiVal = aqiCurrent?.us_aqi ?? null;
    const aqiInfo = getAqiInfo(aqiVal);
    el.metricAqiValue.textContent = aqiVal !== null ? Math.round(aqiVal) : '--';
    el.metricAqiBadge.textContent = aqiInfo.level;
    el.metricAqiBadge.className = `rounded-full px-2.5 py-0.5 text-xs font-bold ${aqiInfo.badgeClass}`;
    el.metricAqiDetails.textContent =
      aqiCurrent?.pm2_5 !== undefined ? `PM2.5: ${aqiCurrent.pm2_5.toFixed(1)} µg/m³` : 'PM2.5 --';
    el.metricAqiAdvice.textContent = aqiInfo.advice;

    // Wind & Compass
    const windDeg = current.wind_direction_10m ?? 0;
    el.metricWindSpeed.textContent = formatWind(current.wind_speed_10m);
    el.metricWindGusts.textContent = `Gusts: ${formatWind(current.wind_gusts_10m)}`;
    el.metricWindDir.textContent = `${getCompassDirection(windDeg)} (${Math.round(windDeg)}°)`;
    el.windCompassArrow.style.transform = `rotate(${windDeg}deg)`;

    // Humidity & Dew Point
    const currentPrefix = current.time.slice(0, 13);
    const hourIdx = Math.max(0, hourly.time.findIndex((t) => t.startsWith(currentPrefix)));
    const humidity = Math.round(current.relative_humidity_2m);
    const humComfort = getHumidityComfort(humidity);
    const dewPoint = hourly.dew_point_2m?.[hourIdx];

    el.metricHumidityValue.textContent = `${humidity}%`;
    el.metricHumidityBadge.textContent = humComfort.label;
    el.metricHumidityBadge.className = `rounded-full px-2.5 py-0.5 text-xs font-bold ${humComfort.badgeClass}`;
    el.metricHumidityBar.style.width = `${Math.min(100, humidity)}%`;
    el.metricDewpoint.textContent = dewPoint !== undefined ? `Dew point: ${formatTemp(dewPoint)}` : 'Dew point: --';

    // Visibility & Pressure
    const visibilityMeters = hourly.visibility?.[hourIdx] ?? 10000;
    el.metricVisibility.textContent = formatVisibility(visibilityMeters);
    el.metricPressure.textContent = `${Math.round(current.surface_pressure)} hPa`;
  }

  function renderSolarArc() {
    const { current, daily } = state.weatherData;
    const sunriseIso = daily.sunrise?.[0];
    const sunsetIso = daily.sunset?.[0];

    el.metricSunrise.textContent = formatClockTime(sunriseIso);
    el.metricSunset.textContent = formatClockTime(sunsetIso);

    const riseMin = toMinutesSinceMidnight(sunriseIso);
    const setMin = toMinutesSinceMidnight(sunsetIso);
    const nowMin = toMinutesSinceMidnight(current.time);

    const totalDaylight = Math.max(1, setMin - riseMin);
    const hours = Math.floor(totalDaylight / 60);
    const mins = totalDaylight % 60;
    el.metricDaylight.textContent = `${hours}h ${mins}m daylight`;

    const progress = Math.max(0, Math.min(1, (nowMin - riseMin) / totalDaylight));
    const isDaytime = nowMin >= riseMin && nowMin <= setMin;

    // Quadratic Bezier curve from (24, 95) through control (160, -15) to (296, 95)
    const p0 = { x: 24, y: 95 };
    const p1 = { x: 160, y: -10 };
    const p2 = { x: 296, y: 95 };
    const t = progress;
    const sunX = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
    const sunY = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;

    el.sunArcSvg.innerHTML = `
      <defs>
        <linearGradient id="sunArcGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#FDE047" />
          <stop offset="100%" stop-color="#FB923C" />
        </linearGradient>
      </defs>
      <line x1="12" y1="95" x2="308" y2="95" stroke="rgba(255,255,255,0.2)" stroke-width="1.5" stroke-dasharray="4 4" />
      <path d="M 24 95 Q 160 -10 296 95" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2.5" stroke-dasharray="5 5" />
      <path d="M 24 95 Q 160 -10 296 95" fill="none" stroke="url(#sunArcGrad)" stroke-width="3" stroke-linecap="round" pathLength="100" stroke-dasharray="${(progress * 100).toFixed(1)} 100" />
      <circle cx="24" cy="95" r="4" fill="#FDE047" />
      <circle cx="296" cy="95" r="4" fill="#FB923C" />
      ${
        isDaytime
          ? `<circle cx="${sunX.toFixed(1)}" cy="${sunY.toFixed(1)}" r="10" fill="rgba(253, 224, 71, 0.28)" />
             <circle cx="${sunX.toFixed(1)}" cy="${sunY.toFixed(1)}" r="5.5" fill="#FDE047" stroke="#FFFFFF" stroke-width="1.5" />`
          : `<circle cx="${nowMin < riseMin ? 24 : 296}" cy="95" r="5" fill="#94A3B8" stroke="#FFFFFF" stroke-width="1.5" />`
      }
    `;
  }

  function updateUnitButtonStates() {
    el.unitCBtn.classList.toggle('active', state.tempUnit === 'C');
    el.unitFBtn.classList.toggle('active', state.tempUnit === 'F');
    el.windKmhBtn.classList.toggle('active', state.windUnit === 'kmh');
    el.windMphBtn.classList.toggle('active', state.windUnit === 'mph');
  }

  // Event Wiring
  function bindEvents() {
    el.searchInput.addEventListener('input', () => {
      const value = el.searchInput.value;
      el.clearSearchBtn.classList.toggle('hidden', !value.length);
      clearTimeout(state.searchTimer);
      state.searchTimer = setTimeout(() => searchCities(value), 260);
    });

    el.searchInput.addEventListener('keydown', (e) => {
      if (el.searchDropdown.classList.contains('hidden')) return;
      const count = state.searchResults.length;
      if (!count) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        state.activeResultIndex = (state.activeResultIndex + 1) % count;
        renderSearchDropdown();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        state.activeResultIndex = (state.activeResultIndex - 1 + count) % count;
        renderSearchDropdown();
      } else if (e.key === 'Enter' && state.activeResultIndex >= 0) {
        e.preventDefault();
        selectSearchResult(state.searchResults[state.activeResultIndex]);
      } else if (e.key === 'Escape') {
        closeSearchDropdown();
      }
    });

    el.searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (state.searchResults.length > 0) {
        const target = state.activeResultIndex >= 0 ? state.searchResults[state.activeResultIndex] : state.searchResults[0];
        selectSearchResult(target);
      } else if (el.searchInput.value.trim().length >= 2) {
        searchCities(el.searchInput.value);
      }
    });

    el.clearSearchBtn.addEventListener('click', () => {
      el.searchInput.value = '';
      el.clearSearchBtn.classList.add('hidden');
      closeSearchDropdown();
      el.searchInput.focus();
    });

    document.addEventListener('click', (e) => {
      if (!el.searchForm.contains(e.target)) {
        closeSearchDropdown();
      }
    });

    el.geoBtn.addEventListener('click', handleGeolocation);

    el.unitCBtn.addEventListener('click', () => {
      state.tempUnit = 'C';
      saveStorage(STORAGE_KEYS.tempUnit, 'C');
      renderAll();
    });

    el.unitFBtn.addEventListener('click', () => {
      state.tempUnit = 'F';
      saveStorage(STORAGE_KEYS.tempUnit, 'F');
      renderAll();
    });

    el.windKmhBtn.addEventListener('click', () => {
      state.windUnit = 'kmh';
      saveStorage(STORAGE_KEYS.windUnit, 'kmh');
      renderAll();
    });

    el.windMphBtn.addEventListener('click', () => {
      state.windUnit = 'mph';
      saveStorage(STORAGE_KEYS.windUnit, 'mph');
      renderAll();
    });

    const handleRefresh = () => loadWeatherForLocation(state.currentLocation);
    el.refreshBtn.addEventListener('click', handleRefresh);
    el.refreshBtnMobile.addEventListener('click', handleRefresh);
    el.pinCityBtn.addEventListener('click', togglePinCurrentCity);

    el.hourlyScrollLeft.addEventListener('click', () => {
      el.hourlyList.scrollBy({ left: -280, behavior: 'smooth' });
    });
    el.hourlyScrollRight.addEventListener('click', () => {
      el.hourlyList.scrollBy({ left: 280, behavior: 'smooth' });
    });
  }

  // Initialize
  function init() {
    updateUnitButtonStates();
    renderSavedCities();
    bindEvents();
    if (new URLSearchParams(window.location.search).get('demo') === '1') {
      loadDemoData();
      return;
    }
    loadWeatherForLocation(state.currentLocation);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
