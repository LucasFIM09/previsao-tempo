const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const STORAGE_KEY = "previsao-tempo:ultima-cidade";

const DEFAULT_PLACE = {
  name: "Recife",
  admin1: "Pernambuco",
  country: "Brasil",
  latitude: -8.05389,
  longitude: -34.88111,
};

const form = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const searchButton = document.querySelector("#search-button");
const suggestions = document.querySelector("#suggestions");
const errorBanner = document.querySelector("#error-banner");
const weather = document.querySelector("#weather");

const cityName = document.querySelector("#city-name");
const localTime = document.querySelector("#local-time");
const currentCard = document.querySelector("#current-card");
const currentIcon = document.querySelector("#current-icon");
const currentTemp = document.querySelector("#current-temp");
const currentCondition = document.querySelector("#current-condition");
const feelsLike = document.querySelector("#feels-like");
const humidity = document.querySelector("#humidity");
const wind = document.querySelector("#wind");
const precipitation = document.querySelector("#precipitation");
const forecastPlace = document.querySelector("#forecast-place");
const forecastGrid = document.querySelector("#forecast-grid");

const wholeNumber = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const weekdayShort = new Intl.DateTimeFormat("pt-BR", { weekday: "short" });

let requestCounter = 0;
let suggestionsTimer;
let suggestionsController;

/* utilidades ------------------------------------------------------------ */

async function fetchJSON(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`Falha na requisição (HTTP ${response.status})`);
  }
  return response.json();
}

function formatPlace(place) {
  return [place.name, place.country].filter(Boolean).join(", ");
}

function setBusy(busy) {
  weather.setAttribute("aria-busy", String(busy));
  searchButton.disabled = busy;
}

function showError(message) {
  errorBanner.textContent = message;
  errorBanner.hidden = false;
}

function clearError() {
  errorBanner.hidden = true;
  errorBanner.textContent = "";
}

function savePlace(place) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(place));
  } catch {
    /* armazenamento indisponível: segue sem salvar */
  }
}

function readSavedPlace() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const place = JSON.parse(raw);
    const valid =
      place &&
      typeof place.name === "string" &&
      Number.isFinite(place.latitude) &&
      Number.isFinite(place.longitude);
    return valid ? place : null;
  } catch {
    return null;
  }
}

/* previsao -------------------------------------------------------------- */

function renderForecast(daily) {
  forecastGrid.replaceChildren();

  daily.time.forEach((dateString, index) => {
    const date = new Date(`${dateString}T12:00:00`);
    const weekday = weekdayShort.format(date).replace(".", "");
    const dayLabel =
      index === 0 ? "Hoje" : weekday.charAt(0).toUpperCase() + weekday.slice(1);
    const info = describeWeather(daily.weather_code[index]);
    const max = wholeNumber.format(daily.temperature_2m_max[index]);
    const min = wholeNumber.format(daily.temperature_2m_min[index]);
    const rain = daily.precipitation_probability_max[index];

    const card = document.createElement("article");
    card.className = "forecast-card";
    if (index === 0) {
      card.classList.add("is-today");
    }

    const day = document.createElement("p");
    day.className = "day";
    day.textContent = dayLabel;

    const icon = document.createElement("span");
    icon.className = "forecast-icon";
    icon.textContent = info.icon;
    icon.setAttribute("role", "img");
    icon.setAttribute("aria-label", info.label);

    const temps = document.createElement("p");
    temps.className = "temps";
    const strong = document.createElement("strong");
    strong.textContent = `${max}°`;
    const low = document.createElement("span");
    low.textContent = `${min}°`;
    temps.append(strong, low);

    const rainElement = document.createElement("p");
    rainElement.className = "rain";
    rainElement.textContent =
      rain === null || rain === undefined ? "sem chuva prevista" : `☔ ${wholeNumber.format(rain)}%`;

    card.append(day, icon, temps, rainElement);
    forecastGrid.append(card);
  });
}

function renderCurrent(place, data) {
  const current = data.current;
  const isDay = current.is_day === 1;
  const info = describeWeather(current.weather_code, isDay);

  cityName.textContent = formatPlace(place);

  const [datePart, timePart = ""] = current.time.split("T");
  const date = new Date(`${datePart}T12:00:00`);
  const dateLabel = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(date);

  localTime.textContent = `${dateLabel} · ${timePart.slice(0, 5)} (horário local)`;
  currentCard.dataset.period = isDay ? "day" : "night";
  currentIcon.textContent = info.icon;
  currentTemp.textContent = wholeNumber.format(current.temperature_2m);
  currentCondition.textContent = info.label;
  feelsLike.textContent = `${wholeNumber.format(current.apparent_temperature)} °C`;
  humidity.textContent = `${wholeNumber.format(current.relative_humidity_2m)}%`;
  wind.textContent = `${wholeNumber.format(current.wind_speed_10m)} km/h`;
  precipitation.textContent = `${oneDecimal.format(current.precipitation)} mm`;

  forecastPlace.textContent = formatPlace(place);
  renderForecast(data.daily);
}

async function loadWeather(place) {
  const requestId = ++requestCounter;
  clearError();
  setBusy(true);
  hideSuggestions();

  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    timezone: "auto",
    forecast_days: "5",
  });

  try {
    const data = await fetchJSON(`${FORECAST_URL}?${params}`);

    if (requestId !== requestCounter) {
      return;
    }

    renderCurrent(place, data);
    savePlace(place);
  } catch (error) {
    if (requestId === requestCounter) {
      showError(
        "Não foi possível carregar a previsão agora. Verifique sua conexão e tente novamente.",
      );
      console.error(error);
    }
  } finally {
    if (requestId === requestCounter) {
      setBusy(false);
    }
  }
}

/* busca e sugestoes ----------------------------------------------------- */

async function geocode(query, signal) {
  const params = new URLSearchParams({
    name: query,
    count: "5",
    language: "pt",
    format: "json",
  });
  const data = await fetchJSON(`${GEOCODING_URL}?${params}`, { signal });
  return data.results || [];
}

function hideSuggestions() {
  suggestions.hidden = true;
  suggestions.replaceChildren();
}

function renderSuggestions(results) {
  if (!results.length) {
    hideSuggestions();
    return;
  }

  const fragment = document.createDocumentFragment();

  results.forEach((place) => {
    const item = document.createElement("li");
    const button = document.createElement("button");

    button.type = "button";
    button.className = "suggestion";
    button.setAttribute("role", "option");

    const name = document.createElement("span");
    name.textContent = place.name;

    const details = document.createElement("small");
    details.textContent = [place.admin1, place.country].filter(Boolean).join(" · ");

    button.append(name, details);
    button.addEventListener("click", () => {
      cityInput.value = place.name;
      hideSuggestions();
      loadWeather(place);
    });

    item.append(button);
    fragment.append(item);
  });

  suggestions.replaceChildren(fragment);
  suggestions.hidden = false;
}

async function loadSuggestions(term) {
  suggestionsController?.abort();
  suggestionsController = new AbortController();

  try {
    const results = await geocode(term, suggestionsController.signal);
    if (cityInput.value.trim() !== term) {
      return;
    }
    renderSuggestions(results);
  } catch (error) {
    if (error.name !== "AbortError") {
      hideSuggestions();
    }
  }
}

async function searchCity(term) {
  const query = term.split(",")[0].trim();
  if (!query) {
    cityInput.focus();
    return;
  }

  clearError();
  hideSuggestions();
  searchButton.disabled = true;

  try {
    const results = await geocode(query);

    if (!results.length) {
      showError(`Não encontramos "${query}". Tente outro nome de cidade.`);
      return;
    }

    const place = results[0];
    cityInput.value = place.name;
    await loadWeather(place);
  } catch (error) {
    showError("Falha ao buscar a cidade. Confira sua conexão e tente novamente.");
    console.error(error);
  } finally {
    searchButton.disabled = false;
  }
}

/* eventos --------------------------------------------------------------- */

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchCity(cityInput.value);
});

cityInput.addEventListener("input", () => {
  clearTimeout(suggestionsTimer);
  const term = cityInput.value.trim();

  if (term.length < 2) {
    hideSuggestions();
    return;
  }

  suggestionsTimer = setTimeout(() => loadSuggestions(term), 320);
});

cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideSuggestions();
  }
});

document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest("#search-form")) {
    hideSuggestions();
  }
});

document.querySelectorAll("[data-city]").forEach((button) => {
  button.addEventListener("click", () => {
    cityInput.value = button.dataset.city;
    searchCity(button.dataset.city);
  });
});

/* inicializacao --------------------------------------------------------- */

const savedPlace = readSavedPlace();

if (savedPlace) {
  cityInput.value = savedPlace.name;
}

loadWeather(savedPlace || DEFAULT_PLACE);
