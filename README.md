# 🌤️ Weather & Country Facts API

A full-stack web application that displays real-time weather data and interesting country facts for any city in the world. Built with Node.js, Express, and vanilla JavaScript.

![Weather App Screenshot](screenshots/weather-app-dark.png)
![Weather App Screenshot](screenshots/weather-app-light.png)

## Table of Contents

- [Features](#features)
- [Technologies Used](#technologies-used)
- [Setup Instructions](#setup-instructions)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Design Decisions](#design-decisions)
- [Screenshots](#screenshots)

## Features

### Core Weather Features

- **Real-time Weather Data**: Temperature, feels-like temperature, weather description
- **Location Information**: City name, country code, coordinates (latitude/longitude)
- **Weather Details**: Wind speed, humidity, visibility, cloudiness
- **Rain Volume**: Precipitation data for the last 3 hours

### Additional Features (Country Facts API)

- **Country Information**: Official name, capital city, region/subregion
- **Demographics**: Population (formatted), area size
- **Cultural Data**: Languages spoken, currencies used
- **Fun Facts**: Timezone, driving side, country flag

### UI/UX Features

- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Quick Search**: Pre-defined city buttons for fast access
- **Loading States**: Visual feedback during API calls
- **Error Handling**: User-friendly error messages

## Technologies Used

### Backend

- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **Axios** - HTTP client for API requests

### Frontend

- **HTML5** - Semantic markup
- **CSS3** - Styling with Flexbox/Grid, CSS Variables, Media Queries
- **Vanilla JavaScript** - DOM manipulation and API communication

### External APIs

1. **OpenWeather API** - Real-time weather data
   - Documentation: https://openweathermap.org/api
2. **REST Countries API** - Country information and facts
   - Documentation: https://restcountries.com/

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm (Node Package Manager)
- OpenWeather API Key (free tier available)

### Installation Steps

1. **Clone or download the project**

   ```bash
   cd weather_api
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure API Key**

   Get your free API key from [OpenWeather](https://openweathermap.org/api):

   - Sign up for a free account
   - Navigate to "API Keys" section
   - Copy your API key

   Set the API key in one of these ways:

   **Option A: Environment Variable (Recommended)**

   ```bash
   # Windows (PowerShell)
   $env:OPENWEATHER_API_KEY="your_api_key_here"

   # Windows (CMD)
   set OPENWEATHER_API_KEY=your_api_key_here

   # Linux/Mac
   export OPENWEATHER_API_KEY=your_api_key_here
   ```

   **Option B: Direct Edit**

   Open `server.js` and replace my api with your API key:

   ```javascript
   const OPENWEATHER_API_KEY = "your_api_key";
   ```

4. **Start the server**

   ```bash
   npm start
   ```

   Or for development with auto-reload:

   ```bash
   npm run dev
   ```

5. **Open in browser**
   ```
   http://localhost:3000
   ```

## API Documentation

### Base URL

```
http://localhost:3000/api
```

### Endpoints

#### 1. Get Weather Data

```http
GET /api/weather?city={cityName}
```

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|--------|----------|--------------------|
| city | string | Yes | Name of the city |

**Example Request:**

```bash
curl "http://localhost:3000/api/weather?city=London"
```

**Example Response:**

```json
{
  "success": true,
  "city": "London",
  "country_code": "GB",
  "coordinates": {
    "latitude": 51.5085,
    "longitude": -0.1257
  },
  "temperature": {
    "current": 12.5,
    "feels_like": 11.2,
    "min": 10.8,
    "max": 13.9,
    "unit": "°C"
  },
  "description": "scattered clouds",
  "weather_icon": "03d",
  "wind": {
    "speed": 4.12,
    "unit": "m/s",
    "degree": 230
  },
  "humidity": 76,
  "pressure": 1015,
  "visibility": 10000,
  "clouds": 40,
  "rain_3h": 0,
  "timestamp": "2025-12-25T12:00:00.000Z"
}
```

#### 2. Get Country Facts

```http
GET /api/country/{countryCode}
```

**Parameters:**
| Parameter | Type | Required | Description |
|-------------|--------|----------|--------------------------------|
| countryCode | string | Yes | ISO 3166-1 alpha-2 code (e.g., GB, US, JP) |

**Example Request:**

```bash
curl "http://localhost:3000/api/country/GB"
```

**Example Response:**

```json
{
  "success": true,
  "name": {
    "common": "United Kingdom",
    "official": "United Kingdom of Great Britain and Northern Ireland"
  },
  "capital": "London",
  "region": "Europe",
  "subregion": "Northern Europe",
  "population": 67215293,
  "population_formatted": "67.22 million",
  "area": 242900,
  "area_formatted": "242,900 km²",
  "languages": ["English"],
  "currencies": [
    {
      "code": "GBP",
      "name": "British pound",
      "symbol": "£"
    }
  ],
  "timezones": ["UTC-08:00", "UTC-05:00", "UTC+00:00"],
  "flag": "https://flagcdn.com/w320/gb.svg",
  "driving_side": "left"
}
```

#### 3. Get Combined Weather & Country Data

```http
GET /api/weather-and-country?city={cityName}
```

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|--------|----------|--------------------|
| city | string | Yes | Name of the city |

**Example Request:**

```bash
curl "http://localhost:3000/api/weather-and-country?city=Tokyo"
```

This endpoint returns combined weather and country data in a single response.

#### 4. Health Check

```http
GET /api/health
```

**Example Response:**

```json
{
  "success": true,
  "status": "Server is running",
  "timestamp": "2025-12-25T12:00:00.000Z"
}
```

### Error Responses

All endpoints return errors in this format:

```json
{
  "success": false,
  "error": "Error message description"
}
```

**Common HTTP Status Codes:**
| Code | Description |
|------|--------------------------------------|
| 400 | Bad Request - Missing parameters |
| 401 | Unauthorized - Invalid API key |
| 404 | Not Found - City/Country not found |
| 500 | Internal Server Error |

## Project Structure

```
weather_api/
├── server.js              # Main Express server with API routes
├── package.json           # Dependencies and scripts
├── README.md              # Documentation
├── public/                # Static frontend files
│   ├── index.html         # Main HTML page
│   ├── styles.css         # CSS with responsive design
│   └── script.js          # Client-side JavaScript
└── screenshots/           # App screenshots (optional)
    └── weather-app.png
```

## Design Decisions

### 1. Server-Side API Calls

All external API calls are made from the backend to:

- **Security**: API keys are never exposed to the client
- **Data Processing**: Server can filter and format data before sending
- **Error Handling**: Centralized error management

### 2. Combined Endpoint

The `/api/weather-and-country` endpoint reduces frontend complexity by:

- Making a single HTTP request instead of two
- Server handles the orchestration of multiple API calls
- Reduces latency for the end user

### 3. Responsive CSS Architecture

- **CSS Variables**: Easy theming and maintenance
- **Mobile-First Approach**: Base styles for mobile, enhanced for larger screens
- **CSS Grid & Flexbox**: Modern layout techniques for flexibility

### 4. Progressive Enhancement

- Core functionality works without JavaScript
- Enhanced UX features (loading states, animations) added via JS
- Graceful degradation on older browsers

### 5. Error Handling Strategy

- Server validates all inputs before API calls
- Specific error messages for different failure scenarios
- User-friendly messages displayed in the UI

---

## License

ISC License

## Author

Madias Bek

Group SE-2430

Backend Development Assignment - 2025

---
