const cityInput = document.querySelector(".city-input");
const searchButton = document.querySelector(".search-btn");
const locationButton = document.querySelector(".location-btn");
const currentWeatherDiv = document.querySelector(".current-weather");
const weatherCardsDiv = document.querySelector(".weather-cards");
const API_KEY = "f00c38e0279b7bc85480c3fe775d518c"; // OpenWeatherMap API key

const createWeatherCard = (cityName, weatherItem, index, unit) => {
    const tempUnit = unit === "imperial" ? "°F" : "°C";
    const temp = weatherItem.main.temp.toFixed(1);
    const windSpeed = unit === "imperial" ? `${weatherItem.wind.speed} MPH` : `${weatherItem.wind.speed} M/S`;

    if (index === 0) {
        return `
        <div class="details">
            <h2>${cityName} (${weatherItem.dt_txt.split(" ")[0]})</h2>
            <h6>Temperature: ${temp}${tempUnit}</h6>
            <h6>Wind: ${windSpeed}</h6>
            <h6>Humidity: ${weatherItem.main.humidity}%</h6>
        </div>
        <div class="icon">
            <img src="https://openweathermap.org/img/wn/${weatherItem.weather[0].icon}@4x.png" alt="weather-icon">
            <h6>${weatherItem.weather[0].description}</h6>
        </div>`;
    } else {
        return `
        <li class="card">
            <h3>${weatherItem.dt_txt.split(" ")[0]}</h3>
            <img src="https://openweathermap.org/img/wn/${weatherItem.weather[0].icon}@4x.png" alt="weather-icon">
            <h6>Temp: ${temp}${tempUnit}</h6>
            <h6>Wind: ${windSpeed}</h6>
            <h6>Humidity: ${weatherItem.main.humidity}%</h6>
        </li>`;
    }
};

const getWeatherDetails = (cityName, latitude, longitude) => {
    const unit = localStorage.getItem("unit") || "metric";
    const WEATHER_API_URL = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&units=${unit}&appid=${API_KEY}`;

    fetch(WEATHER_API_URL)
        .then(response => response.json())
        .then(data => {
            const uniqueForecastDays = [];
            const fiveDaysForecast = data.list.filter(forecast => {
                const forecastDate = new Date(forecast.dt_txt).getDate();
                if (!uniqueForecastDays.includes(forecastDate)) {
                    return uniqueForecastDays.push(forecastDate);
                }
            });

            cityInput.value = "";
            currentWeatherDiv.innerHTML = "";
            weatherCardsDiv.innerHTML = "";

            fiveDaysForecast.forEach((weatherItem, index) => {
                const html = createWeatherCard(cityName, weatherItem, index, unit);
                if (index === 0) {
                    currentWeatherDiv.insertAdjacentHTML("beforeend", html);
                } else {
                    weatherCardsDiv.insertAdjacentHTML("beforeend", html);
                }
            });
        })
        .catch(() => {
            alert("An error occurred while fetching the weather forecast!");
        });
};

const getCityCoordinates = () => {
    const cityName = cityInput.value.trim();
    if (cityName === "") return;

    const API_URL = `https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${API_KEY}`;
    fetch(API_URL)
        .then(response => response.json())
        .then(data => {
            if (!data.length) return alert(`No coordinates found for ${cityName}`);
            const { lat, lon, name } = data[0];
            getWeatherDetails(name, lat, lon);
        })
        .catch(() => {
            alert("An error occurred while fetching the coordinates!");
        });
};

const getUserCoordinates = () => {
    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        return;
    }

    locationButton.textContent = "Locating...";
    locationButton.disabled = true;
    navigator.geolocation.getCurrentPosition(
        position => {
            const { latitude, longitude } = position.coords;
    
            const NOMINATIM_API = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`;
    
            fetch(NOMINATIM_API)
                .then(res => res.json())
                .then(data => {
                    const address = data.address;
                    const cityName = address.city || address.town || address.village || address.county || "Your Location";
    
                    getWeatherDetails(cityName, latitude, longitude);
                })
                .catch(() => {
                    alert("Error while fetching city name from coordinates.");
                    getWeatherDetails(`${latitude.toFixed(2)}, ${longitude.toFixed(2)}`, latitude, longitude);
                })
                .finally(() => {
                    locationButton.textContent = "Use Current Location";
                    locationButton.disabled = false;
                });
        },
        error => {
            let message = "Failed to get location.";
            if (error.code === error.PERMISSION_DENIED) {
                message = "Location permission denied. Please allow access and try again.";
            }
            alert(message);
            locationButton.textContent = "Use Current Location";
            locationButton.disabled = false;
        }
    );
}    
locationButton.addEventListener("click", getUserCoordinates);
searchButton.addEventListener("click", getCityCoordinates);
cityInput.addEventListener("keyup", e => e.key === "Enter" && getCityCoordinates());
