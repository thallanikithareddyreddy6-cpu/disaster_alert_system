import { useState } from "react";
import AlertBox from "./Alertbox";
import "./App.css";

function App() {
  const [city, setCity] = useState("");
  const [alert, setAlert] = useState("");

  const API_KEY = "68d97978fbabf476fb740bd037d9fe1e";

  const getWeather = async () => {
    console.log("Button clicked");
    if (!city) {
      setAlert("❗ Please enter a city name");
      return;
    }
  
    try {
        console.log("Fetching coordinates...");
      // 1. Get coordinates
      const coords = await getCoordinates(city);
      console.log("Coords:", coords);
  
      if (!coords) {
        setAlert("❌ City not found");
        return;
      }
  
      // 2. Weather API
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}`
      );
      const weatherData = await weatherRes.json();
  
      let alertMessage = "";
  
      if (weatherData.cod === 200) {
        const weather = weatherData.weather[0].main.toLowerCase();
  
        if (weather.includes("rain") || weather.includes("storm")) {
          alertMessage += `⚠️ Weather Alert: ${weather.toUpperCase()} in ${city}<br/>`;
        } else {
          alertMessage += `☀️ Weather: ${weather} in ${city}\n`;
        }
      }
  
      // 3. NASA disasters
      const disasters = await getDisasters();
      console.log("Disasters count:", disasters.length);
      console.log("First disaster:", disasters[0]);
  
      let disasterFound = false;
  
      disasters.forEach((event) => {
        if (!event.geometry || event.geometry.length === 0) return;
      
        event.geometry.forEach((geo) => {
          const [lon, lat] = geo.coordinates;
      
          if (isNear(coords.lat, coords.lon, lat, lon, 2000)) {
            alertMessage += `🌍 Disaster: ${event.title} <br/>`;
            disasterFound = true;
          }
        });
      });
  
      if (!disasterFound) {
        alertMessage += "<br/>🌍 No nearby disasters.<br/>";
        alertMessage += "🌍 Showing global active disasters:<br/>";
      
        disasters.slice(0, 3).forEach((event) => {
          alertMessage += `🌍 ${event.title} <br/>`;
        });
      }
  
      setAlert(alertMessage);
    } catch (error) {
      setAlert("⚠️ Error fetching data");
    }
  };
  const getCoordinates = async (city) => {
    const res = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${API_KEY}`
    );
    const data = await res.json();
  
    if (data.length === 0) return null;
  
    return {
      lat: data[0].lat,
      lon: data[0].lon,
    };
  };
  const getDisasters = async () => {
    try {
      const res = await fetch(
        "https://eonet.gsfc.nasa.gov/api/v3/events?limit=10"
      );
  
      if (!res.ok) {
        console.log("NASA API failed");
        return [];
      }
  
      const data = await res.json();
      return data.events || [];
    } catch (error) {
      console.log("NASA Error:", error);
      return [];
    }
  };
  const isNear = (lat1, lon1, lat2, lon2, maxDistance = 2000) => {
    const R = 6371; // Earth radius in KM
  
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
  
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
  
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
  
    return distance <= maxDistance; // 500 km range
  };

  const speakAlert = async () => {
  if (!alert) return;

  // 1. CLEANING & SUMMARIZING LOGIC
  // Remove HTML tags and Emojis for the TTS engine
  let cleanText = alert
    .replace(/<\/?[^>]+(>|$)/g, " ") // Remove HTML tags
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, ""); // Remove Emojis

  // 2. FORMATTING INTO A NATURAL SUMMARY
  // We split the text to identify the weather part and the disaster part
  const lines = cleanText.split("\n").filter(line => line.trim() !== "");
  
  let summary = "Here is your disaster safety summary. ";
  
  if (lines.length > 0) {
    // Make the weather report sound natural
    summary += `Currently, the ${lines[0].trim()}. `;
    
    // Check if there are disasters mentioned
    const disasters = lines.slice(1).filter(l => l.includes("Disaster") || l.includes("active disasters"));
    
    if (disasters.length > 0) {
      summary += "Regarding active threats: " + disasters.join(". ") + ". ";
    }
  }

  summary += "Please stay alert and remain safe.";

  // 3. SEND TO BACKEND
  try {
    const response = await fetch("https://disaster_alert_backend-production.up.railway.app", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: summary }), // Sending the polished summary
    });

    const data = await response.json();
    if (data.audio) {
      const audio = new Audio(data.audio);
      audio.play();
    }
  } catch (error) {
    console.error("TTS Error:", error);
  }
};

  return (
    <div className="container">
      <h1>🌍 Disaster Alert System</h1>

      <input
        type="text"
        placeholder="Enter City"
        value={city}
        onChange={(e) => setCity(e.target.value)}
      />

      <br />

      <button onClick={getWeather}>Check Alert</button>

      {alert && <AlertBox message={alert} />}

      <br />

      <button onClick={speakAlert}>🔊 Speak Alert</button>
    </div>
  );
}

export default App;