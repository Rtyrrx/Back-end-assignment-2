const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY || '4bd0a9260dd66937b33a942ebab3a248';
const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

const COUNTRIES_BASE_URL = 'https://restcountries.com/v3.1';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/weather', async (req, res) => {
    const { city } = req.query;

    if (!city) {
        return res.status(400).json({
            success: false,
            error: 'City parameter is required'
        });
    }

    try {
        const response = await axios.get(OPENWEATHER_BASE_URL, {
            params: {
                q: city,
                appid: OPENWEATHER_API_KEY,
                units: 'metric'
            }
        });

        const data = response.data;

        const weatherData = {
            success: true,
            city: data.name,
            country_code: data.sys.country,
            coordinates: {
                latitude: data.coord.lat,
                longitude: data.coord.lon
            },
            temperature: {
                current: data.main.temp,
                feels_like: data.main.feels_like,
                min: data.main.temp_min,
                max: data.main.temp_max,
                unit: '°C'
            },
            description: data.weather[0].description,
            weather_icon: data.weather[0].icon,
            wind: {
                speed: data.wind.speed,
                unit: 'm/s',
                degree: data.wind.deg || null
            },
            humidity: data.main.humidity,
            pressure: data.main.pressure,
            visibility: data.visibility,
            clouds: data.clouds.all,
            rain_3h: data.rain ? data.rain['3h'] || 0 : 0,
            timestamp: new Date(data.dt * 1000).toISOString(),
            timezone: data.timezone
        };

        res.json(weatherData);

    } catch (error) {
        console.error('Weather API Error:', error.message);

        if (error.response) {
            if (error.response.status === 404) {
                return res.status(404).json({
                    success: false,
                    error: 'City not found. Please check the city name.'
                });
            }
            if (error.response.status === 401) {
                return res.status(401).json({
                    success: false,
                    error: 'Invalid API key. Please configure a valid OpenWeather API key.'
                });
            }
        }

        res.status(500).json({
            success: false,
            error: 'Failed to fetch weather data. Please try again later.'
        });
    }
});


app.get('/api/country/:code', async (req, res) => {
    const { code } = req.params;

    if (!code || code.length !== 2) {
        return res.status(400).json({
            success: false,
            error: 'Valid 2-letter country code is required'
        });
    }

    try {
        const response = await axios.get(`${COUNTRIES_BASE_URL}/alpha/${code}`);
        const data = response.data[0];

        const countryFacts = {
            success: true,
            name: {
                common: data.name.common,
                official: data.name.official
            },
            capital: data.capital ? data.capital[0] : 'N/A',
            region: data.region,
            subregion: data.subregion || 'N/A',
            population: data.population,
            population_formatted: formatPopulation(data.population),
            area: data.area,
            area_formatted: `${data.area.toLocaleString()} km²`,
            languages: data.languages ? Object.values(data.languages) : [],
            currencies: data.currencies ? formatCurrencies(data.currencies) : [],
            timezones: data.timezones,
            flag: data.flags.svg,
            flag_alt: data.flags.alt || `Flag of ${data.name.common}`,
            coat_of_arms: data.coatOfArms?.svg || null,
            borders: data.borders || [],
            landlocked: data.landlocked,
            driving_side: data.car?.side || 'N/A',
            start_of_week: data.startOfWeek,
            maps: {
                google: data.maps?.googleMaps,
                openstreet: data.maps?.openStreetMaps
            }
        };

        res.json(countryFacts);

    } catch (error) {
        console.error('Country API Error:', error.message);

        if (error.response && error.response.status === 404) {
            return res.status(404).json({
                success: false,
                error: 'Country not found. Please check the country code.'
            });
        }

        res.status(500).json({
            success: false,
            error: 'Failed to fetch country data. Please try again later.'
        });
    }
});

app.get('/api/weather-and-country', async (req, res) => {
    const { city } = req.query;

    if (!city) {
        return res.status(400).json({
            success: false,
            error: 'City parameter is required'
        });
    }

    try {
        const weatherResponse = await axios.get(OPENWEATHER_BASE_URL, {
            params: {
                q: city,
                appid: OPENWEATHER_API_KEY,
                units: 'metric'
            }
        });

        const weatherData = weatherResponse.data;
        const countryCode = weatherData.sys.country;

        const countryResponse = await axios.get(`${COUNTRIES_BASE_URL}/alpha/${countryCode}`);
        const countryData = countryResponse.data[0];

        const combinedData = {
            success: true,
            weather: {
                city: weatherData.name,
                country_code: countryCode,
                coordinates: {
                    latitude: weatherData.coord.lat,
                    longitude: weatherData.coord.lon
                },
                temperature: {
                    current: weatherData.main.temp,
                    feels_like: weatherData.main.feels_like,
                    min: weatherData.main.temp_min,
                    max: weatherData.main.temp_max,
                    unit: '°C'
                },
                description: weatherData.weather[0].description,
                weather_icon: weatherData.weather[0].icon,
                wind: {
                    speed: weatherData.wind.speed,
                    unit: 'm/s',
                    degree: weatherData.wind.deg || null
                },
                humidity: weatherData.main.humidity,
                pressure: weatherData.main.pressure,
                visibility: weatherData.visibility,
                clouds: weatherData.clouds.all,
                rain_3h: weatherData.rain ? weatherData.rain['3h'] || 0 : 0,
                timestamp: new Date(weatherData.dt * 1000).toISOString()
            },
            country: {
                name: countryData.name.common,
                official_name: countryData.name.official,
                capital: countryData.capital ? countryData.capital[0] : 'N/A',
                region: countryData.region,
                subregion: countryData.subregion || 'N/A',
                population: countryData.population,
                population_formatted: formatPopulation(countryData.population),
                area: `${countryData.area.toLocaleString()} km²`,
                languages: countryData.languages ? Object.values(countryData.languages) : [],
                currencies: countryData.currencies ? formatCurrencies(countryData.currencies) : [],
                flag: countryData.flags.svg,
                timezones: countryData.timezones,
                driving_side: countryData.car?.side || 'N/A'
            }
        };

        res.json(combinedData);

    } catch (error) {
        console.error('Combined API Error:', error.message);

        if (error.response) {
            if (error.response.status === 404) {
                return res.status(404).json({
                    success: false,
                    error: 'City not found. Please check the city name.'
                });
            }
            if (error.response.status === 401) {
                return res.status(401).json({
                    success: false,
                    error: 'Invalid API key. Please configure a valid OpenWeather API key.'
                });
            }
        }

        res.status(500).json({
            success: false,
            error: 'Failed to fetch data. Please try again later.'
        });
    }
});

function formatPopulation(population) {
    if (population >= 1000000000) {
        return (population / 1000000000).toFixed(2) + ' billion';
    }
    if (population >= 1000000) {
        return (population / 1000000).toFixed(2) + ' million';
    }
    if (population >= 1000) {
        return (population / 1000).toFixed(2) + ' thousand';
    }
    return population.toString();
}

function formatCurrencies(currencies) {
    return Object.entries(currencies).map(([code, info]) => ({
        code: code,
        name: info.name,
        symbol: info.symbol
    }));
}

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        status: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found'
    });
});

app.use((err, req, res, next) => {
    console.error('Server Error:', err.stack);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

app.listen(PORT, () => {
    console.log(`Weather & Country Facts API Server`);
});

module.exports = app;
