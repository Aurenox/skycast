const API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const REQUEST_TIMEOUT_MS = 12000;

class WeatherError extends Error {
  constructor(code, message, { status = null, cause } = {}) {
    super(message, { cause });
    this.name = 'WeatherError';
    this.code = code;
    this.status = status;
  }
}

/** Returns current weather, or throws WeatherError with a stable code and status. */
export async function getWeatherByCity(city) {
  let timeoutId;

  try {
    const query = typeof city === 'string' ? city.trim() : '';
    if (!query) {
      throw new WeatherError('EMPTY_CITY', 'A city is required.');
    }

    // Load lazily so a missing, Git-ignored config does not break the page.
    let apiKey;
    try {
      const config = await import('./config.js');
      apiKey = config.API_KEY;
    } catch (cause) {
      throw new WeatherError('CONFIG_ERROR', 'Local API configuration is missing.', { cause });
    }

    if (typeof apiKey !== 'string' || !apiKey.trim() || apiKey.includes('YOUR_')) {
      throw new WeatherError('CONFIG_ERROR', 'An OpenWeatherMap API key is required.');
    }

    const url = new URL(API_URL);
    url.search = new URLSearchParams({ q: query, appid: apiKey.trim(), units: 'metric' });
    const controller = new AbortController();
    timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      const code = response.status === 404
        ? 'CITY_NOT_FOUND'
        : response.status === 401 ? 'INVALID_API_KEY' : 'HTTP_ERROR';
      throw new WeatherError(code, `Weather request failed with HTTP ${response.status}.`, {
        status: response.status,
      });
    }

    const data = await response.json();
    if (
      typeof data?.name !== 'string' || !data.name.trim()
      || !Array.isArray(data.weather) || typeof data.weather[0]?.main !== 'string'
      || !Number.isFinite(data.main?.temp) || !Number.isFinite(data.main?.humidity)
      || !Number.isFinite(data.wind?.speed)
    ) {
      throw new WeatherError('INVALID_RESPONSE', 'The weather response is incomplete.');
    }

    return data;
  } catch (error) {
    if (error instanceof WeatherError) throw error;
    if (error.name === 'AbortError') {
      throw new WeatherError('TIMEOUT', 'The weather request timed out.', { cause: error });
    }
    if (error instanceof TypeError) {
      throw new WeatherError('NETWORK_ERROR', 'The weather service could not be reached.', { cause: error });
    }
    throw new WeatherError('INVALID_RESPONSE', 'The weather response could not be read.', { cause: error });
  } finally {
    clearTimeout(timeoutId);
  }
}
