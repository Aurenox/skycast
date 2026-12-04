const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

module.exports = async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  const fail = (status, code) => response.status(status).json({ error: { code } });
  let timeoutId;

  try {
    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET');
      return fail(405, 'METHOD_NOT_ALLOWED');
    }

    const city = typeof request.query?.city === 'string' ? request.query.city.trim() : '';
    if (!city || city.length > 120) return fail(400, 'INVALID_CITY');

    if (process.env.WEATHER_ENABLED?.trim().toLowerCase() === 'false') {
      return fail(503, 'SERVICE_DISABLED');
    }
    const apiKey = process.env.OPENWEATHER_API_KEY?.trim();
    if (!apiKey || apiKey.includes('YOUR_')) return fail(503, 'CONFIG_ERROR');

    const url = new URL(API_URL);
    url.search = new URLSearchParams({ q: city, appid: apiKey, units: 'metric' });
    const controller = new AbortController();
    timeoutId = setTimeout(() => controller.abort(), 10000);
    const upstream = await fetch(url, { signal: controller.signal });

    if (!upstream.ok) {
      const code = upstream.status === 404 ? 'CITY_NOT_FOUND'
        : upstream.status === 401 ? 'INVALID_API_KEY' : 'HTTP_ERROR';
      console.error('Skycast weather provider failed:', { code, status: upstream.status });
      return fail(upstream.status, code);
    }

    const data = await upstream.json();
    if (
      typeof data?.name !== 'string' || !data.name.trim()
      || !Array.isArray(data.weather) || typeof data.weather[0]?.main !== 'string'
      || !Number.isFinite(data.main?.temp) || !Number.isFinite(data.main?.humidity)
      || !Number.isFinite(data.wind?.speed)
    ) return fail(502, 'INVALID_RESPONSE');

    // Return only weather fields; never forward provider diagnostics or credentials.
    return response.status(200).json({
      name: data.name,
      sys: { country: typeof data.sys?.country === 'string' ? data.sys.country : '' },
      weather: [{
        main: data.weather[0].main,
        description: typeof data.weather[0].description === 'string'
          ? data.weather[0].description : data.weather[0].main,
      }],
      main: { temp: data.main.temp, humidity: data.main.humidity },
      wind: { speed: data.wind.speed },
      dt: Number.isFinite(data.dt) ? data.dt : null,
      timezone: Number.isFinite(data.timezone) ? data.timezone : null,
    });
  } catch (error) {
    const code = error?.name === 'AbortError' ? 'TIMEOUT'
      : error instanceof TypeError ? 'NETWORK_ERROR' : 'INVALID_RESPONSE';
    // Fetch errors can contain the upstream URL, so log only the safe classification.
    console.error('Skycast server request failed:', { code });
    return fail(code === 'TIMEOUT' ? 504 : 502, code);
  } finally {
    clearTimeout(timeoutId);
  }
};
