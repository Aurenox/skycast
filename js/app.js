import { getWeatherByCity } from './weather.js';
import { renderWeather, setLoading, showError, dismissError } from './ui.js';

const form = document.querySelector('#search-form');
const cityInput = document.querySelector('#city-input');
const dismissButton = document.querySelector('#dismiss-error');
let requestInFlight = false;

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (requestInFlight) return;

  const city = cityInput.value.trim();
  cityInput.value = city;
  dismissError();
  cityInput.removeAttribute('aria-invalid');

  if (!city) {
    showError('EMPTY_CITY');
    cityInput.setAttribute('aria-invalid', 'true');
    cityInput.focus();
    return;
  }

  requestInFlight = true;
  setLoading(true);

  try {
    const weather = await getWeatherByCity(city);
    renderWeather(weather);
  } catch (error) {
    console.error('Skycast could not load weather:', error);
    showError(error.code, error.status);
    if (error.code === 'CITY_NOT_FOUND') cityInput.setAttribute('aria-invalid', 'true');
  } finally {
    requestInFlight = false;
    setLoading(false);
  }
});

dismissButton.addEventListener('click', () => {
  dismissError();
  cityInput.removeAttribute('aria-invalid');
  cityInput.focus();
});

cityInput.addEventListener('input', () => {
  cityInput.removeAttribute('aria-invalid');
});
