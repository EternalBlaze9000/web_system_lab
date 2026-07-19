// ===== DOM Elements =====
const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city');
const weatherDisplay = document.getElementById('weather-display');
const themeToggle = document.getElementById('theme-toggle');
const offlineBanner = document.getElementById('offline-banner');
const recentCitiesContainer = document.getElementById('recent-cities');

// ===== Configuration =====
const API_KEY = '649efee1f0fc2b2ffd4e87ddc9eeaa60';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes in milliseconds
const MAX_RECENT_CITIES = 5;
const STORAGE_KEYS = {
    LAST_CITY: 'weather_last_city',
    THEME: 'weather_theme',
    CACHE: 'weather_cache',
    RECENT_CITIES: 'weather_recent_cities'
};

// ===== Debug Logger =====
function debugLog(type, message, data = null) {
    const timestamp = new Date().toLocaleTimeString(); // this stores the date and time
    const prefix = `[Weather App Debug] ${timestamp} -`;
    
    switch(type) {
        case 'storage':
            console.log(`${prefix} 📦 STORAGE: ${message}`, data || '');
            break;
        case 'cache':
            console.log(`${prefix} 💾 CACHE: ${message}`, data || '');
            break;
        case 'api':
            console.log(`${prefix} 🌐 API: ${message}`, data || '');
            break;
        case 'offline':
            console.log(`${prefix} 📡 OFFLINE: ${message}`, data || '');
            break;
        case 'ui':
            console.log(`${prefix} 🎨 UI: ${message}`, data || '');
            break;
        default:
            console.log(`${prefix} ${message}`, data || '');
    }
}

// ===== Offline Awareness =====
    // ===== PART 1: Check current state (for page load) =====
function updateOfflineStatus() {
    const isOffline = !navigator.onLine;   // ← What's the status NOW?
        /* "navigator.onLine" is a browser property that returns:
            •  true if the browser is online
            •  false if the browser is offline 
        */
    if (isOffline) {
        offlineBanner.style.display = 'block';
        debugLog('offline', 'Browser is OFFLINE - Showing offline banner', { 
            online: false,
            timestamp: new Date().toISOString()
        });
        // note: debugLog is a userDefined function
    } else {
        offlineBanner.style.display = 'none';
        debugLog('offline', 'Browser is ONLINE - Hiding offline banner', {
            online: true,
            timestamp: new Date().toISOString()
        });
    }
}

// Listen for online/offline events
    // ===== PART 2: Listen for changes (for future events) =====
window.addEventListener('online', () => {
    debugLog('offline', '🟢 Browser came ONLINE');
    updateOfflineStatus();
});

window.addEventListener('offline', () => {
    debugLog('offline', '🔴 Browser went OFFLINE');
    updateOfflineStatus();
});

// ===== Theme Management =====


function updateThemeButton(isDark) { // Helper function to update button text based on theme
    themeToggle.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
}

// 1.
function loadTheme() { // - Reads from localStorage and SETS the initial state
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    debugLog('storage', 'Loading theme preference from localStorage', { theme: savedTheme || 'not set' });
    
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggle.textContent = '☀️ Light Mode'; 
            /* themeToggle is accessing the 'id' of the button "theme-toggle" 
            and just changing the text view between "dark mode" and 
            "light mode" */
        debugLog('storage', 'Applied DARK theme');
    } else {
        document.body.classList.remove('dark-theme');
        themeToggle.textContent = '🌙 Dark Mode';
        debugLog('storage', 'Applied LIGHT theme (default)');
    }
}

function toggleTheme() { //  - CHANGES the state and saves it
    /*  1. TOGGLE the class on body -->     document.body.classList.toggle('dark-theme');
        // If body has 'dark-theme' → remove it
        // If body doesn't have 'dark-theme' → add it
     */
    document.body.classList.toggle('dark-theme');
    
    /*
     2. CHECK if dark theme is now active
        // .contains() returns true if class exists, false if not
        // If we just toggled it ON → isDark = true
        // If we just toggled it OFF → isDark = false
    */
    const isDark = document.body.classList.contains('dark-theme');

    /* 3. SAVE preference to localStorage
        // If isDark is true → save 'dark'
        // If isDark is false → save 'light'
    */
    localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');

    /*  4. UPDATE the button text --> this part is just visual change "textContent"
        // If dark is active → show '☀️ Light Mode' (click to go light)
        // If light is active → show '🌙 Dark Mode' (click to go dark)
    */
    themeToggle.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
    
    debugLog('storage', 'Theme toggled and saved', { 
        theme: isDark ? 'dark' : 'light',
        stored: localStorage.getItem(STORAGE_KEYS.THEME)
    });
}

// ===== Recent Cities Management =====
function getRecentCities() {
    const stored = localStorage.getItem(STORAGE_KEYS.RECENT_CITIES);
    if (!stored) {
        debugLog('storage', 'No recent cities found in localStorage', { recentCities: [] });
        return [];
    }
    /*
    try catch is for console.log display and
     If localStorage data is corrupt/invalid, JSON.parse() would throw an error
    With try-catch, we handle it gracefully
    */ 
    try {
        const cities = JSON.parse(stored);
        debugLog('storage', 'Retrieved recent cities from localStorage', { 
            cities: cities,
            count: cities.length
        });
        return cities;
    } catch (error) {
        debugLog('storage', 'Error parsing recent cities', { error: error.message });
        return [];
    }
}

function saveRecentCity(city) {
    let cities = getRecentCities();
    
    // Remove if already exists
    const existingIndex = cities.findIndex(c => c.toLowerCase() === city.toLowerCase());
    if (existingIndex !== -1) {
        cities.splice(existingIndex, 1);
        debugLog('storage', `City "${city}" already in recent list, moving to top`);
    }
    
    // Add to front
    cities.unshift(city); // adds to the front
    
    // Keep only last MAX_RECENT_CITIES
    if (cities.length > MAX_RECENT_CITIES) {
        const removed = cities.pop();
        debugLog('storage', `Removed "${removed}" from recent cities (limit ${MAX_RECENT_CITIES})`);
    }
    
    localStorage.setItem(STORAGE_KEYS.RECENT_CITIES, JSON.stringify(cities));
    debugLog('storage', 'Saved recent cities to localStorage', { 
        cities: cities,
        count: cities.length
    });
    
    renderRecentCities();
}

function renderRecentCities() {
    const cities = getRecentCities();
    
    // Clear container
    recentCitiesContainer.innerHTML = '';
    
    if (cities.length === 0) {
        debugLog('ui', 'No recent cities to display');
        return;
    }
    
    debugLog('ui', 'Rendering recent cities', { cities: cities });
    
    const label = document.createElement('span');
    label.textContent = 'Recent: ';
    label.style.marginRight = '8px';
    recentCitiesContainer.appendChild(label);
    
    cities.forEach((city, index) => {
        const cityBtn = document.createElement('button');
        cityBtn.textContent = city;
        cityBtn.classList.add('recent-city-btn');
        
        cityBtn.addEventListener('click', () => {
            debugLog('ui', `Clicked recent city: "${city}"`);
            cityInput.value = city;
            handleSearch(city);
        });
        
        recentCitiesContainer.appendChild(cityBtn);
        
        // Add separator except after last
        if (index < cities.length - 1) {
            const separator = document.createElement('span');
            separator.textContent = ' | ';
            separator.style.margin = '0 4px';
            recentCitiesContainer.appendChild(separator);
        }
        
        debugLog('ui', `Added recent city button: "${city}"`);
    });
}

// ===== Cache Management =====
function getCachedWeather(city) {
    const cacheData = localStorage.getItem(STORAGE_KEYS.CACHE);
    if (!cacheData) {
        debugLog('cache', `No cache data found for "${city}"`, { exists: false });
        return null;
    }
    
    try {
        const cache = JSON.parse(cacheData);
        debugLog('cache', 'Retrieved cache data from localStorage', { 
            city: cache.city,
            timestamp: new Date(cache.timestamp).toLocaleTimeString(),
            age: Math.round((Date.now() - cache.timestamp) / 1000) + 's'
        });
        
        if (cache.city.toLowerCase() !== city.toLowerCase()) {
            debugLog('cache', `Cache city mismatch: stored "${cache.city}" vs requested "${city}"`);
            return null;
        }
        
        const now = Date.now();
        const age = now - cache.timestamp;
        const isExpired = age > CACHE_DURATION;
        
        if (isExpired) {
            debugLog('cache', `Cache EXPIRED for "${city}"`, { 
                age: Math.round(age / 1000) + 's',
                maxAge: Math.round(CACHE_DURATION / 1000) + 's',
                action: 'Removing expired cache'
            });
            localStorage.removeItem(STORAGE_KEYS.CACHE);
            return null;
        }
        
        debugLog('cache', `✅ CACHE HIT for "${city}"`, { 
            age: Math.round(age / 1000) + 's',
            remaining: Math.round((CACHE_DURATION - age) / 1000) + 's',
            usingCachedData: true
        });
        
        return cache.data;
    } catch (error) {
        debugLog('cache', 'Error parsing cache data', { error: error.message });
        return null;
    }
}

function setCachedWeather(city, data) {
    const cache = {
        city: city,
        data: data,
        timestamp: Date.now()
    };
    localStorage.setItem(STORAGE_KEYS.CACHE, JSON.stringify(cache));
    debugLog('cache', `✅ Cached weather data for "${city}"`, { 
        timestamp: new Date(cache.timestamp).toLocaleTimeString(),
        expiresIn: Math.round(CACHE_DURATION / 1000) + 's'
    });
}

// ===== Weather Display Functions =====
function createWeatherCard(data) {
    const { name, sys, main, weather, wind } = data;
        /* accessing the data from json and displaying here. Instead of writing:
            const name = data.name;
            const sys = data.sys;
            const main = data.main; ... so on, we write : const { name, sys, main, weather, wind } = data;
        */
    debugLog('ui', 'Creating weather card', { city: name, country: sys.country });
    
    // Create card container
    const card = document.createElement('div');
    card.classList.add('weather-card');
    
    // City header
    const cityHeader = document.createElement('h2');
    cityHeader.textContent = `${name}, ${sys.country}`;
    card.appendChild(cityHeader);
    
    // Weather info container (flex row)
    const infoContainer = document.createElement('div');
    infoContainer.classList.add('weather-info');
    
    // Icon
    const iconImg = document.createElement('img');
    iconImg.src = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;
    iconImg.alt = weather[0].description;
    infoContainer.appendChild(iconImg);
    
    // Temp and description container
    const tempContainer = document.createElement('div');
    
    const tempPara = document.createElement('p');
    tempPara.classList.add('temperature');
    tempPara.textContent = `${Math.round(main.temp)}°C`;
    tempContainer.appendChild(tempPara);
    
    const descPara = document.createElement('p');
    descPara.classList.add('description');
    descPara.textContent = weather[0].description;
    tempContainer.appendChild(descPara);
    
    infoContainer.appendChild(tempContainer);
    card.appendChild(infoContainer);
    
    // Details container
    const detailsContainer = document.createElement('div');
    detailsContainer.classList.add('details');
    
    // Feels like
    const feelsLike = document.createElement('p');
    feelsLike.innerHTML = `<strong>Feels like:</strong> ${Math.round(main.feels_like)}°C`;
    detailsContainer.appendChild(feelsLike);
    
    // Humidity
    const humidity = document.createElement('p');
    humidity.innerHTML = `<strong>Humidity:</strong> ${main.humidity}%`;
    detailsContainer.appendChild(humidity);
    
    // Wind speed
    const windSpeed = document.createElement('p');
    windSpeed.innerHTML = `<strong>Wind Speed:</strong> ${wind.speed} m/s`;
    detailsContainer.appendChild(windSpeed);
    
    card.appendChild(detailsContainer);
    
    debugLog('ui', 'Weather card created successfully');
    return card;
}

function displayWeather(data) {
    
    weatherDisplay.innerHTML = ''; // Clear display this clears the "Loading weather..." 
    debugLog('ui', 'Cleared weather display');
    
    // Create and append weather card
    const card = createWeatherCard(data);
    weatherDisplay.appendChild(card); /// then "Loading weather..." is replaced by WeatherCard
    debugLog('ui', 'Weather card appended to display');
}

function showLoading() {
    weatherDisplay.innerHTML = ''; // Clear display this clears whatever was present
    const loadingPara = document.createElement('p');
    loadingPara.textContent = 'Loading weather...'; /// then WeatherCard is replaced by "Loading weather..."
    weatherDisplay.appendChild(loadingPara);
    debugLog('ui', 'Showing loading state');
}

function showError(message) {
    weatherDisplay.innerHTML = '';
    const errorPara = document.createElement('p');
    errorPara.textContent = `❌ ${message}`;
    weatherDisplay.appendChild(errorPara);
    debugLog('ui', 'Showing error message', { message: message });
}

// ===== API Call =====
async function fetchWeather(city) {
    debugLog('api', `Starting weather fetch for "${city}"`);
    
    // Check cache first
    const cachedData = getCachedWeather(city);
    if (cachedData) {
        debugLog('api', `🔄 Using CACHED data for "${city}" - No API call made`);
        return cachedData;
    }
    
    // Check internet connection
    if (!navigator.onLine) {
        debugLog('offline', `❌ Cannot fetch "${city}" - Browser is offline`);
        throw new Error('Unable to connect. Please check your internet connection.');
    }
    
    const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
    debugLog('api', `Making API call to OpenWeatherMap`, { 
        city: city,
        url: url.replace(API_KEY, 'HIDDEN_KEY')
    });
    
    try {
        const response = await fetch(url);
        debugLog('api', `API response received`, { 
            status: response.status,
            statusText: response.statusText,
            ok: response.ok
        });
        
        if (!response.ok) {
            let errorMessage;
            if (response.status === 404) {
                errorMessage = 'City not found. Please check the spelling.';
                debugLog('api', `❌ City not found: "${city}"`);
            } else if (response.status === 401) {
                errorMessage = 'API key invalid. Please check your API key.';
                debugLog('api', `❌ Invalid API key`);
            } else {
                errorMessage = 'Unable to fetch weather data. Please try again.';
                debugLog('api', `❌ API error: ${response.status} ${response.statusText}`);
            }
            throw new Error(errorMessage);
        }
        
        const data = await response.json();
        debugLog('api', `✅ API call successful for "${city}"`, { 
            temperature: data.main.temp,
            weather: data.weather[0].description
        });
        
        // Cache the result
        setCachedWeather(city, data);
        debugLog('api', `💾 Cached API result for "${city}"`);
        
        return data;
    } catch (error) {
        if (error.message === 'Failed to fetch') {
            debugLog('offline', `❌ Network error: Failed to fetch "${city}"`);
            throw new Error('Unable to connect. Please check your internet connection.');
        }
        throw error;
    }
}

// ===== Search Handler =====
async function handleSearch(city) {
    if (!city || city.trim() === '') {
        debugLog('ui', 'Empty city name - showing error');
        showError('Please enter a city name');
        return;
    }
    
    city = city.trim();
    debugLog('ui', `Search initiated for: "${city}"`);
    showLoading();  //  IMMEDIATELY shows "Loading weather..."
    
    try {
        const weatherData = await fetchWeather(city);
        displayWeather(weatherData);  // Replaces "Loading weather..." with actual data
        
        // Save last searched city
        localStorage.setItem(STORAGE_KEYS.LAST_CITY, city);
        debugLog('storage', `Saved "${city}" as last searched city`, {
            lastCity: localStorage.getItem(STORAGE_KEYS.LAST_CITY)
        });
        
        // Save to recent cities
        saveRecentCity(city);
        
        debugLog('ui', `✅ Successfully displayed weather for "${city}"`);
    } catch (error) {
        debugLog('ui', `❌ Error displaying weather for "${city}"`, { error: error.message });
        showError(error.message);
    }
}

// ===== Event Listeners =====
searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const city = cityInput.value.trim();
    debugLog('ui', `Form submitted with city: "${city}"`);
    handleSearch(city);
});

themeToggle.addEventListener('click', toggleTheme);

// ===== Initialize Application =====
function initApp() {
    debugLog('ui', '🚀 Initializing Weather App...');
    debugLog('ui', `Browser online status: ${navigator.onLine}`);
    
    // Load theme
    loadTheme();
    
    // Load recent cities
    renderRecentCities();
    
    // Update offline status
    updateOfflineStatus();
    
    // Restore last searched city
    const lastCity = localStorage.getItem(STORAGE_KEYS.LAST_CITY);
    if (lastCity) {
        debugLog('storage', `Found last searched city: "${lastCity}"`);
        cityInput.value = lastCity;
        handleSearch(lastCity);
    } else {
        debugLog('storage', 'No last searched city found in localStorage');
    }
    
    debugLog('ui', '✅ Weather App initialized successfully');
}

// Start the app
initApp();