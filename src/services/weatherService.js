import axios from 'axios';
import * as Location from 'expo-location';

// Use OpenMeteo for free weather data without API Key
const BASE_URL = 'https://api.open-meteo.com/v1/forecast';

export const getCurrentWeather = async () => {
    try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            return { success: false, error: 'Permission to access location was denied' };
        }

        const location = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = location.coords;

        // Get location name from coordinates
        const geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
        const locationName = geocode[0]
            ? `${geocode[0].district || geocode[0].subregion || geocode[0].city || ''}, ${geocode[0].region || ''}`
            : `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;

        const response = await axios.get(BASE_URL, {
            params: {
                latitude,
                longitude,
                current_weather: true,
                hourly: 'temperature_2m,relativehumidity_2m,precipitation',
                daily: 'temperature_2m_max,temperature_2m_min',
                timezone: 'auto'
            }
        });

        const currentWeather = response.data.current_weather;
        const hourly = response.data.hourly;

        // Get current hour index
        const now = new Date();
        const currentHour = now.getHours();

        return {
            success: true,
            data: {
                temperature: currentWeather.temperature,
                windspeed: currentWeather.windspeed,
                weathercode: currentWeather.weathercode,
                humidity: hourly.relativehumidity_2m[currentHour] || 0,
                precipitation: hourly.precipitation[currentHour] || 0,
                time: currentWeather.time,
            },
            location: {
                latitude,
                longitude,
                name: locationName
            }
        };
    } catch (error) {
        console.error("Error fetching weather:", error);
        return { success: false, error: error.message };
    }
};

// Helper function to get weather description from code
export const getWeatherDescription = (code) => {
    const weatherCodes = {
        0: 'ท้องฟ้าแจ่มใส',
        1: 'ท้องฟ้าแจ่มใสเป็นส่วนใหญ่',
        2: 'มีเมฆบางส่วน',
        3: 'มีเมฆมาก',
        45: 'มีหมอก',
        48: 'มีหมอกแข็ง',
        51: 'มีพรำเล็กน้อย',
        53: 'มีพรำปานกลาง',
        55: 'มีพรำหนาแน่น',
        61: 'ฝนตกเล็กน้อย',
        63: 'ฝนตกปานกลาง',
        65: 'ฝนตกหนัก',
        71: 'หิมะตกเล็กน้อย',
        73: 'หิมะตกปานกลาง',
        75: 'หิมะตกหนัก',
        80: 'ฝนฟ้าคะนอง',
        95: 'พายุฝนฟ้าคะนอง',
        96: 'พายุฝนฟ้าคะนองพร้อมลูกเห็บ',
    };
    return weatherCodes[code] || 'ไม่ทราบสภาพอากาศ';
};

// Helper function to get weather icon
export const getWeatherIcon = (code, isDay = true) => {
    if (code === 0) return isDay ? 'sunny' : 'moon';
    if (code >= 1 && code <= 3) return isDay ? 'partly-sunny' : 'cloudy-night';
    if (code >= 45 && code <= 48) return 'cloud';
    if (code >= 51 && code <= 67) return 'rainy';
    if (code >= 71 && code <= 77) return 'snow';
    if (code >= 80 && code <= 82) return 'thunderstorm';
    if (code >= 95) return 'thunderstorm';
    return 'partly-sunny';
};
