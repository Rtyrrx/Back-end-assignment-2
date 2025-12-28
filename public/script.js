const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const loadingIndicator = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');
const errorText = document.getElementById('error-text');
const resultsSection = document.getElementById('results');
const quickCityButtons = document.querySelectorAll('.quick-city-btn');


const weatherIcon = document.getElementById('weather-icon');
const temperatureEl = document.getElementById('temperature');
const weatherDescriptionEl = document.getElementById('weather-description');
const cityNameEl = document.getElementById('city-name');
const coordinatesEl = document.getElementById('coordinates');
const feelsLikeEl = document.getElementById('feels-like');
const windSpeedEl = document.getElementById('wind-speed');
const humidityEl = document.getElementById('humidity');
const rainVolumeEl = document.getElementById('rain-volume');
const visibilityEl = document.getElementById('visibility');
const cloudsEl = document.getElementById('clouds');

// Country Elements
const countryFlagEl = document.getElementById('country-flag');
const countryNameEl = document.getElementById('country-name');
const countryOfficialNameEl = document.getElementById('country-official-name');
const capitalEl = document.getElementById('capital');
const regionEl = document.getElementById('region');
const populationEl = document.getElementById('population');
const areaEl = document.getElementById('area');
const languagesEl = document.getElementById('languages');
const currencyEl = document.getElementById('currency');
const timezoneEl = document.getElementById('timezone');
const drivingSideEl = document.getElementById('driving-side');

function init() {
    searchForm.addEventListener('submit', handleSearch);

    quickCityButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const city = btn.dataset.city;
            cityInput.value = city;
            fetchWeatherData(city);
        });
    });

    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSearch(e);
        }
    });
}


function handleSearch(e) {
    e.preventDefault();
    const city = cityInput.value.trim();

    if (!city) {
        showError('Please enter a city name');
        return;
    }

    fetchWeatherData(city);
}


async function fetchWeatherData(city) {
    showLoading();
    hideError();
    hideResults();

    try {
        const response = await fetch(`/api/weather-and-country?city=${encodeURIComponent(city)}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || 'Failed to fetch weather data');
        }

        updateWeatherUI(data.weather);
        updateCountryUI(data.country);

        hideLoading();
        showResults();

    } catch (error) {
        console.error('Error fetching data:', error);
        hideLoading();
        showError(error.message || 'An error occurred. Please try again.');
    }
}

function updateWeatherUI(weather) {
    const iconCode = weather.weather_icon;
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
    weatherIcon.alt = weather.description;


    temperatureEl.textContent = Math.round(weather.temperature.current);
    weatherDescriptionEl.textContent = weather.description;

    cityNameEl.textContent = `${weather.city}, ${weather.country_code}`;
    coordinatesEl.textContent = `📍 ${weather.coordinates.latitude.toFixed(4)}, ${weather.coordinates.longitude.toFixed(4)}`;

    feelsLikeEl.textContent = `${Math.round(weather.temperature.feels_like)}°C`;
    windSpeedEl.textContent = `${weather.wind.speed} m/s`;
    humidityEl.textContent = `${weather.humidity}%`;
    rainVolumeEl.textContent = `${weather.rain_3h} mm`;
    visibilityEl.textContent = `${(weather.visibility / 1000).toFixed(1)} km`;
    cloudsEl.textContent = `${weather.clouds}%`;
}


function updateCountryUI(country) {
    countryFlagEl.src = country.flag;
    countryFlagEl.alt = `Flag of ${country.name}`;
    countryNameEl.textContent = country.name;
    countryOfficialNameEl.textContent = country.official_name;

    capitalEl.textContent = country.capital;
    regionEl.textContent = `${country.region}${country.subregion !== 'N/A' ? ` / ${country.subregion}` : ''}`;
    populationEl.textContent = country.population_formatted;
    areaEl.textContent = country.area;

    languagesEl.textContent = country.languages.length > 0
        ? country.languages.slice(0, 3).join(', ') + (country.languages.length > 3 ? '...' : '')
        : 'N/A';

    if (country.currencies && country.currencies.length > 0) {
        const currency = country.currencies[0];
        currencyEl.textContent = `${currency.name} (${currency.symbol || currency.code})`;
    } else {
        currencyEl.textContent = 'N/A';
    }
    timezoneEl.textContent = country.timezones && country.timezones.length > 0
        ? country.timezones[0]
        : 'N/A';


    drivingSideEl.textContent = capitalizeFirst(country.driving_side);
}


function showLoading() {
    loadingIndicator.classList.remove('hidden');
}

function hideLoading() {
    loadingIndicator.classList.add('hidden');
}

function showResults() {
    resultsSection.classList.remove('hidden');
}

function hideResults() {
    resultsSection.classList.add('hidden');
}

function showError(message) {
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}

function capitalizeFirst(string) {
    if (!string) return 'N/A';
    return string.charAt(0).toUpperCase() + string.slice(1);
}

document.addEventListener('DOMContentLoaded', init);
