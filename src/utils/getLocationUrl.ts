export const getLocationUrl = (location: string) => {
  const params = new URLSearchParams({
    name: String(location),
  });

  return `https://geocoding-api.open-meteo.com/v1/search?${params}`;
};
