 
    const apiKey = "5fb1f61c9eacb83b27da7e7f13d3006d";

    // Search by city
    function getWeather() {
      const city = document.getElementById("cityInput").value.trim();
      if (!city) return alert("Please enter a city!");
      fetchWeather(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`,
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
      );
    }

    // Auto location
    function getLocationWeather() {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            fetchWeather(
              `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`,
              `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
            );
          },
          () => alert("Location access denied!")
        );
      }
    }

    // Fetch current + forecast
    async function fetchWeather(currentUrl, forecastUrl) {
      document.getElementById("loading").classList.remove("d-none");
      document.getElementById("weatherResult").classList.add("d-none");
      document.getElementById("forecast").classList.add("d-none");

      try {
        const [currentRes, forecastRes] = await Promise.all([
          fetch(currentUrl),
          fetch(forecastUrl)
        ]);
        const currentData = await currentRes.json();
        const forecastData = await forecastRes.json();
        document.getElementById("loading").classList.add("d-none");

        if (currentData.cod != 200) {
          alert("City not found!");
          return;
        }

        // Current weather
        document.getElementById("cityName").innerText = `${currentData.name}, ${currentData.sys.country}`;
        document.getElementById("temperature").innerText = currentData.main.temp.toFixed(1) + "°C";
        document.getElementById("condition").innerText = currentData.weather[0].description;
        document.getElementById("weatherIcon").src = `https://openweathermap.org/img/wn/${currentData.weather[0].icon}@4x.png`;
        document.getElementById("humidity").innerText = currentData.main.humidity;
        document.getElementById("wind").innerText = (currentData.wind.speed * 3.6).toFixed(1);

        document.getElementById("weatherResult").classList.remove("d-none");
        setBackground(currentData.weather[0].main.toLowerCase());

        // Forecast
        showForecast(forecastData.list);

      } catch {
        document.getElementById("loading").classList.add("d-none");
        alert("Error fetching weather!");
      }
    }

    // Forecast
    function showForecast(list) {
      const forecastCards = document.getElementById("forecastCards");
      forecastCards.innerHTML = "";

      const daily = list.filter(item => item.dt_txt.includes("12:00:00")).slice(0, 5);

      daily.forEach(item => {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString("en-US", { weekday: "short" });
        const temp = item.main.temp.toFixed(1) + "°C";
        const icon = `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`;
        const desc = item.weather[0].description;

        forecastCards.innerHTML += `
          <div class="forecast-card">
            <h5>${day}</h5>
            <img src="${icon}" alt="icon">
            <p>${temp}</p>
            <small>${desc}</small>
          </div>
        `;
      });

      document.getElementById("forecast").classList.remove("d-none");
    }

    // Backgrounds
    function setBackground(condition) {
      let bgUrl = "";
      if (condition.includes("clear")) {
        bgUrl = "url('https://images.unsplash.com/photo-1501973801540-537f08ccae7b')";
      } else if (condition.includes("cloud")) {
        bgUrl = "url('https://images.unsplash.com/photo-1501630834273-4b5604d2ee31')";
      } else if (condition.includes("rain")) {
        bgUrl = "url('https://images.unsplash.com/photo-1527766833261-b09c3163a791')";
      } else if (condition.includes("snow")) {
        bgUrl = "url('https://images.unsplash.com/photo-1608889175123-74a962f8c03c')";
      } else if (condition.includes("thunder") || condition.includes("storm")) {
        bgUrl = "url('https://images.unsplash.com/photo-1504384308090-c894fdcc538d')";
      } else if (condition.includes("mist") || condition.includes("fog") || condition.includes("haze")) {
        bgUrl = "url('https://images.unsplash.com/photo-1505483531331-fc3cf89fd382')";
      } else {
        bgUrl = "url('https://images.unsplash.com/photo-1499346030926-9a72daac6c63')";
      }
      document.body.style.background = `${bgUrl} no-repeat center center fixed`;
      document.body.style.backgroundSize = "cover";
    }
