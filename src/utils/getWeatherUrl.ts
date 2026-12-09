type Units = 'metric' | 'imperial';

export const getWeatherUrl = (latitude: number, longitude: number, units: Units) => {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,relative_humidity_2m,wind_speed_10m',
    temperature_unit: units === 'metric' ? 'celsius' : 'fahrenheit',
    wind_speed_unit: units === 'metric' ? 'kmh' : 'mph',
    precipitation_unit: units === 'metric' ? 'mm' : 'inch',
    timezone: 'auto',
  });

  return `https://api.open-meteo.com/v1/forecast?${params}`;
};
