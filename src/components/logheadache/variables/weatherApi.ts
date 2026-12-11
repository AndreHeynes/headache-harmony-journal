import { getCurrentWeather } from '@/utils/weatherApi';

import { WeatherData } from './types';
import { toast } from "sonner";

export const fetchWeatherData = async (): Promise<WeatherData> => {
  try {
    return await getCurrentWeather();
  } catch (error) {
    toast("Weather data unavailable", {
      description: "Using manual weather input instead"
    });
    throw error;
  }
};
