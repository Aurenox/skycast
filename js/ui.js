const region = document.querySelector('#weather-region');
const cardTemplate = document.querySelector('#weather-card-template');
const searchButton = document.querySelector('#search-button');
const loadingStatus = document.querySelector('#loading-status');
const errorBanner = document.querySelector('#error-banner');
const errorMessage = document.querySelector('#error-message');
const dismissButton = document.querySelector('#dismiss-error');

const conditions = new Map([
  ['Rain', { icon: 'rain.svg', theme: 'rain' }],
  ['Clear', { icon: 'clear.svg', theme: 'clear' }],
  ['Clouds', { icon: 'clouds.svg', theme: 'clouds' }],
  ['Mist', { icon: 'mist.svg', theme: 'mist' }],
]);
const fallback = { icon: 'fallback.svg', theme: 'default' };

const errorMessages = new Map([
  ['EMPTY_CITY', 'Enter a city name to see its weather.'],
  ['CITY_NOT_FOUND', "We couldn't find that city. Check the spelling and try again."],
  ['INVALID_API_KEY', 'The weather connection needs attention. Please try again later.'],
  ['CONFIG_ERROR', "Weather isn't connected yet. Please try again later."],
  ['SERVICE_DISABLED', 'Weather searches are temporarily paused. Please try again later.'],
  ['INVALID_CITY', 'Enter a city name using no more than 120 characters.'],
  ['NETWORK_ERROR', "We couldn't connect to the weather service. Check your internet connection and try again."],
  ['TIMEOUT', 'The weather service is taking a little too long. Please try again.'],
  ['INVALID_RESPONSE', "We couldn't read the latest weather. Please try again in a moment."],
  ['HTTP_ERROR', 'The weather service is temporarily unavailable. Please try again in a moment.'],
]);

function getObservationLabel(data) {
  if (!Number.isFinite(data.dt) || !Number.isFinite(data.timezone)) return 'Current conditions';
  const localDate = new Date((data.dt + data.timezone) * 1000);
  if (Number.isNaN(localDate.getTime())) return 'Current conditions';
  const time = new Intl.DateTimeFormat('en', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC',
  }).format(localDate);
  return `Observed ${time} · city time`;
}

export function renderWeather(data) {
  const fragment = cardTemplate.content.cloneNode(true);
  const field = (name) => fragment.querySelector(`[data-field="${name}"]`);
  const condition = data.weather[0];
  const appearance = conditions.get(condition.main) ?? fallback;
  const description = typeof condition.description === 'string' && condition.description.trim()
    ? condition.description.trim() : condition.main;

  field('city').textContent = data.name;
  field('country').textContent = typeof data.sys?.country === 'string' ? ` / ${data.sys.country}` : '';
  field('temperature').textContent = String(Math.round(data.main.temp));
  field('condition').textContent = description.charAt(0).toUpperCase() + description.slice(1);
  field('humidity').textContent = String(data.main.humidity);
  field('wind').textContent = String(data.wind.speed);
  field('observed').textContent = getObservationLabel(data);
  field('icon').src = `assets/icons/${appearance.icon}`;

  document.body.dataset.condition = appearance.theme;
  region.replaceChildren(fragment);
}

export function setLoading(isLoading) {
  searchButton.disabled = isLoading;
  searchButton.textContent = isLoading ? 'Searching…' : 'Search';
  region.setAttribute('aria-busy', String(isLoading));
  loadingStatus.textContent = isLoading ? 'Finding current conditions…' : '';
  loadingStatus.classList.toggle('is-loading', isLoading);
}

export function showError(code, status) {
  errorMessage.textContent = status === 429
    ? 'Too many weather requests just now. Please wait a moment and try again.'
    : errorMessages.get(code) ?? 'Something went wrong. Please try your search again.';
  errorBanner.classList.add('is-visible');
  dismissButton.hidden = false;
}

export function dismissError() {
  errorMessage.textContent = '';
  errorBanner.classList.remove('is-visible');
  dismissButton.hidden = true;
}
