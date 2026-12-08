export const METRICS = ['metric', 'imperial'] as const;
export type Metric ='metric'|'imperial';
export interface SearchParam{
    city:string;
    metric:Metric;
}
export interface Weather {
  temperature_2m: number;
  relative_humidity_2m: number;
  wind_speed_10m: number;
}

export interface WeatherResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current: Weather;
}