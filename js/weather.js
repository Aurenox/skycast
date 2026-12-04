const API_URL = '/api/weather';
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

    const url = `${API_URL}?${new URLSearchParams({ city: query })}`;
    const controller = new AbortController();
    timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      const knownCodes = new Set([
        'CITY_NOT_FOUND', 'INVALID_API_KEY', 'HTTP_ERROR', 'CONFIG_ERROR',
        'SERVICE_DISABLED', 'NETWORK_ERROR', 'TIMEOUT', 'INVALID_RESPONSE', 'INVALID_CITY',
      ]);
      let payload;
      try {
        payload = await response.json();
      } catch (error) {
        if (error.name === 'AbortError') throw error;
        // A static server or hosting error may return HTML instead of our API JSON.
      }
      const code = knownCodes.has(payload?.error?.code) ? payload.error.code : 'HTTP_ERROR';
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
