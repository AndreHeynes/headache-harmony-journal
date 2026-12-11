import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCurrentWeather, parseCurrentWeather } from '../weatherApi';

const current = { time: '2026-12-11T11:15', temperature_2m: 6.2, relative_humidity_2m: 66, surface_pressure: 1016.5, weather_code: 1 };
const setupLocation = (permission = 'granted', errorCode?: number) => {
  vi.stubGlobal('navigator', {
    permissions: { query: vi.fn().mockResolvedValue({ state: permission }) },
    geolocation: { getCurrentPosition: vi.fn((success, failure) => errorCode ? failure({ code: errorCode }) : success({ coords: { latitude: 51.51234, longitude: -0.13234 } })) },
  });
};
afterEach(() => vi.unstubAllGlobals());

describe('live weather capture', () => {
  it('preserves live temperature, humidity, pressure and provider time in their stated units', () => {
    expect(parseCurrentWeather({ current })).toMatchObject({ condition: 'partly cloudy', temperature: 6.2, humidity: 66, pressure: 1016.5, timestamp: '2026-12-11T11:15:00.000Z' });
  });
  it('shares rounded location but no credentials, referrer or health data', async () => {
    setupLocation();
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ current }) });
    vi.stubGlobal('fetch', fetcher);
    await expect(getCurrentWeather()).resolves.toMatchObject({ temperature: 6.2, pressure: 1016.5 });
    const [url, options] = fetcher.mock.calls[0];
    const params = new URL(url).searchParams;
    expect(params.get('latitude')).toBe('51.51');
    expect(params.get('longitude')).toBe('-0.13');
    expect(params.get('current')).toBe('temperature_2m,relative_humidity_2m,surface_pressure,weather_code');
    expect([...params.keys()].sort()).toEqual(['current', 'forecast_days', 'latitude', 'longitude', 'timezone']);
    expect(options).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer' });
  });
  it('does not request weather when location access is denied', async () => {
    setupLocation('denied');
    const fetcher = vi.fn(); vi.stubGlobal('fetch', fetcher);
    await expect(getCurrentWeather()).rejects.toThrow('LOCATION_DENIED');
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('handles a rejected browser permission without relying on a browser error constructor', async () => {
    setupLocation('prompt', 1);
    const fetcher = vi.fn(); vi.stubGlobal('fetch', fetcher);
    await expect(getCurrentWeather()).rejects.toThrow('LOCATION_DENIED');
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('fails rather than creating weather values when the provider is unavailable', async () => {
    setupLocation(); vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));
    await expect(getCurrentWeather()).rejects.toThrow('Open-Meteo weather is unavailable');
  });
  it.each([undefined, { ...current, surface_pressure: null }, { ...current, relative_humidity_2m: 101 }, { ...current, time: 'bad' }])('rejects incomplete or invalid provider data', value => {
    expect(() => parseCurrentWeather({ current: value })).toThrow();
  });
});
