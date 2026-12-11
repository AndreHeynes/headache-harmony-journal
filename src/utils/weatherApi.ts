
/**
 * Weather API Integration
 * 
 * Provides weather data that may correlate with headache triggers
 */

export interface WeatherData {
  condition: string;
  temperature: number;
  humidity: number;
  pressure: number;
  location?: string;
  timestamp: string;
}

export type LocationPermissionStatus = 'prompt' | 'granted' | 'denied' | 'unsupported';

// Open-access endpoint is for non-commercial evaluation; commercial use needs a licence.
const WEATHER_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';

export function parseCurrentWeather(payload: unknown): WeatherData {
  const current = (payload as { current?: Record<string, unknown> })?.current;
  if (!current || !['temperature_2m', 'relative_humidity_2m', 'surface_pressure', 'weather_code']
    .every(key => typeof current[key] === 'number' && Number.isFinite(current[key])) ||
    typeof current.time !== 'string') {
    throw new Error('Open-Meteo returned incomplete weather data.');
  }
  const timestamp = new Date(`${current.time}Z`);
  if (Number.isNaN(timestamp.getTime()) || (current.relative_humidity_2m as number) < 0 ||
      (current.relative_humidity_2m as number) > 100 || (current.surface_pressure as number) <= 0) {
    throw new Error('Open-Meteo returned invalid weather data.');
  }
  const code = current.weather_code as number;
  const condition = code === 0 ? 'sunny' : code <= 2 ? 'partly cloudy' : code === 3 ? 'overcast' :
    [45, 48].includes(code) ? 'foggy' : [71, 73, 75, 77, 85, 86].includes(code) ? 'snowy' :
    code >= 95 ? 'stormy' : [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code) ? 'rainy' : 'unknown';
  return {
    condition,
    temperature: current.temperature_2m as number,
    humidity: current.relative_humidity_2m as number,
    pressure: current.surface_pressure as number,
    location: 'Approximate current location',
    timestamp: timestamp.toISOString(),
  };
}

/**
 * Check the current location permission status
 */
export const checkLocationPermission = async (): Promise<LocationPermissionStatus> => {
  if (!navigator.geolocation) {
    return 'unsupported';
  }
  
  try {
    if (navigator.permissions) {
      const permissionStatus = await navigator.permissions.query({ name: 'geolocation' });
      return permissionStatus.state as LocationPermissionStatus;
    }
    // Fallback if permissions API is not supported
    return 'prompt';
  } catch {
    // Some browsers don't support permissions.query for geolocation
    return 'prompt';
  }
};

/**
 * Get current weather based on user location
 */
export const getCurrentWeather = async (): Promise<WeatherData> => {
  // First check permission status
  const permissionStatus = await checkLocationPermission();
  
  if (permissionStatus === 'denied') {
    throw new Error('LOCATION_DENIED');
  }
  
  if (permissionStatus === 'unsupported') {
    throw new Error('LOCATION_UNSUPPORTED');
  }
  
  let position: GeolocationPosition;
  try {
    position = await getUserLocation();
  } catch (error) {
    const code = (error as { code?: number })?.code;
    if (code === 1) throw new Error('LOCATION_DENIED');
    throw new Error('Unable to find your location. Please try again.');
  }
  // Share only rounded coordinates (~1 km), never an account ID or headache data.
  const params = new URLSearchParams({
    latitude: position.coords.latitude.toFixed(2),
    longitude: position.coords.longitude.toFixed(2),
    current: 'temperature_2m,relative_humidity_2m,surface_pressure,weather_code',
    timezone: 'UTC',
    forecast_days: '1',
  });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${WEATHER_ENDPOINT}?${params}`, {
      signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
    });
    if (!response.ok) throw new Error('Weather service unavailable.');
    return parseCurrentWeather(await response.json());
  } catch {
    throw new Error('Open-Meteo weather is unavailable. Please try again or use manual weather tags.');
  } finally {
    clearTimeout(timeout);
  }
};

/**
 * Get user's geolocation
 */
const getUserLocation = (): Promise<GeolocationPosition> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("LOCATION_UNSUPPORTED"));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 300000 // Cache for 5 minutes
    });
  });
};

