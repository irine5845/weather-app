// Toggle dark mode
function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");
}

// Main function to get weather
async function getWeather() {
    const result = document.getElementById("weatherResult");
    const cityName = document.getElementById("cityInput").value.trim();

    if (!cityName) {
        result.innerHTML = "<p class='text-danger'>Please enter a city name</p>";
        return;
    }

    try {
        // 1️⃣ Get coordinates from Open-Meteo Geocoding API
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${cityName}`);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
            result.innerHTML = "<p class='text-danger'>City not found</p>";
            return;
        }

        const { latitude: lat, longitude: lon } = geoData.results[0];

        // 2️⃣ Get weather from Open-Meteo
        const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,rain,is_day,weathercode&timezone=auto`);
        const weatherData = await weatherRes.json();

        const temp = weatherData.current.temperature_2m;
        const humidity = weatherData.current.relative_humidity_2m;
        const rain = weatherData.current.rain;
        const isDay = weatherData.current.is_day;
        const code = weatherData.current.weathercode;

        // 3️⃣ Determine icon & condition
        let icon = "☀️";
        let condition = "Clear";

        if (rain > 0) {
            icon = isDay ? "🌧️" : "🌙🌧️";
            condition = "Rainy";
        } else if ([1,2,3].includes(code)) {
            icon = isDay ? "⛅" : "☁️🌙";
            condition = "Cloudy";
        } else {
            icon = isDay ? "☀️" : "🌙";
            condition = "Clear";
        }

        // 4️⃣ Rain animation
        document.querySelectorAll(".rain-drop").forEach(e => e.remove());
        if (rain > 0) {
            for (let i = 0; i < 20; i++) {
                const drop = document.createElement("div");
                drop.className = "rain-drop";
                drop.style.left = Math.random() * window.innerWidth + "px";
                drop.style.animationDuration = 0.5 + Math.random() + "s";
                document.body.appendChild(drop);
            }
        }

        // 5️⃣ Render weather
        result.innerHTML = `
            <div class="weather-icon">${icon}</div>
            <h4>${condition}</h4>
            <p>🌡️ ${temp} °C</p>
            <p>💧 Humidity: ${humidity}%</p>
        `;
    } catch (error) {
        console.error("Error fetching weather:", error);
        result.innerHTML = "<p class='text-danger'>Error fetching weather</p>";
    }
}
