import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Your Murf API Key
const API_KEY = "ap2_9d23771c-494f-4dc5-9d23-4570c2e42252";

// Route
app.post("/speak", async (req, res) => {
  const { text } = req.body;

  try {
    const response = await fetch("https://api.murf.ai/v1/speech/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": API_KEY,
      },
      body: JSON.stringify({
        text: text,
        voiceId: "en-US-natalie",
      }),
    });

    const data = await response.json();

    res.json({ audio: data.audioFile });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Murf API error" });
  }
});

// Server start
app.listen(5000, () => {
  console.log("🚀 Backend running on http://localhost:5000");
});