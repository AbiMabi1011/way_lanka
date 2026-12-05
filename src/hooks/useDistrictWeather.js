import { useEffect, useState } from 'react';

const weatherCache = new Map();

function parseCoords(coordStr) {
  if (!coordStr) return null;
  const nums = coordStr.match(/[\d.]+/g);
  if (!nums || nums.length < 2) return null;
  return { lat: Number(nums[0]), lon: Number(nums[1]) };
}

function describeWeatherCode(code) {
  if (code === 0) return 'Clear Sky';
  if (code <= 3) return 'Partly Cloudy';
  if (code <= 48) return 'Misty / Fog';
  if (code <= 67) return 'Tropical Rain';
  if (code <= 82) return 'Rain Showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Warm & Tropical';
}

export function useDistrictWeather(districtId, coordStr) {
  const [weather, setWeather] = useState(() => weatherCache.get(districtId) || null);

  useEffect(() => {
    if (!districtId || !coordStr) return;

    if (weatherCache.has(districtId)) {
      setWeather(weatherCache.get(districtId));
      return;
    }

    const coords = parseCoords(coordStr);
    if (!coords) return;

    const controller = new AbortController();

    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,weather_code,wind_speed_10m&timezone=Asia%2FColombo`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.current) return;
        const parsed = {
          temp: Math.round(data.current.temperature_2m),
          condition: describeWeatherCode(data.current.weather_code),
          wind: Math.round(data.current.wind_speed_10m),
        };
        weatherCache.set(districtId, parsed);
        setWeather(parsed);
      })
      .catch(() => {
        // Gracefully ignore offline/aborted weather requests
      });

    return () => controller.abort();
  }, [districtId, coordStr]);

  return weather;
}
