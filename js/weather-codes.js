/* Mapeamento dos codigos WMO usados pela Open-Meteo. */

const WEATHER_CODES = {
  0: ["Céu limpo", "☀️", "🌙"],
  1: ["Predomínio de sol", "🌤️", "🌙"],
  2: ["Parcialmente nublado", "⛅", "☁️"],
  3: ["Nublado", "☁️", "☁️"],
  45: ["Neblina", "🌫️", "🌫️"],
  48: ["Neblina com geada", "🌫️", "🌫️"],
  51: ["Garoa leve", "🌦️", "🌧️"],
  53: ["Garoa moderada", "🌦️", "🌧️"],
  55: ["Garoa intensa", "🌧️", "🌧️"],
  56: ["Garoa congelante", "🌧️", "🌧️"],
  57: ["Garoa congelante", "🌧️", "🌧️"],
  61: ["Chuva leve", "🌦️", "🌧️"],
  63: ["Chuva moderada", "🌧️", "🌧️"],
  65: ["Chuva forte", "🌧️", "🌧️"],
  66: ["Chuva congelante", "🌧️", "🌧️"],
  67: ["Chuva congelante", "🌧️", "🌧️"],
  71: ["Neve leve", "🌨️", "🌨️"],
  73: ["Neve moderada", "🌨️", "🌨️"],
  75: ["Neve forte", "❄️", "❄️"],
  77: ["Grãos de neve", "❄️", "❄️"],
  80: ["Pancadas leves", "🌦️", "🌧️"],
  81: ["Pancadas moderadas", "🌧️", "🌧️"],
  82: ["Pancadas fortes", "⛈️", "⛈️"],
  85: ["Pancadas de neve", "🌨️", "🌨️"],
  86: ["Pancadas de neve", "🌨️", "🌨️"],
  95: ["Trovoada", "⛈️", "⛈️"],
  96: ["Trovoada com granizo", "⛈️", "⛈️"],
  99: ["Trovoada com granizo", "⛈️", "⛈️"],
};

function describeWeather(code, isDay = true) {
  const entry = WEATHER_CODES[code];
  if (!entry) {
    return { label: "Condição desconhecida", icon: "🌡️" };
  }
  return { label: entry[0], icon: isDay ? entry[1] : entry[2] };
}
