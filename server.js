import "dotenv/config";
import express from "express";

const app = express();
const port = Number(process.env.PORT ?? 5173);
const isProduction = process.argv.includes("--production") || process.env.NODE_ENV === "production";
const voiceId = process.env.ELEVENLABS_VOICE_ID ?? "JBFqnCBsd6RMkjVDRZzb";
const modelId = process.env.ELEVENLABS_MODEL_ID ?? "eleven_multilingual_v2";
const api = express.Router();

app.use(express.json({ limit: "128kb" }));

api.get("/voice/status", (_, res) => {
  res.json({
    configured: Boolean(process.env.ELEVENLABS_API_KEY),
    voiceId,
    modelId
  });
});

api.post("/voice/speak", async (req, res) => {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";

  if (!apiKey) {
    res.status(500).json({ error: "Missing ELEVENLABS_API_KEY in .env." });
    return;
  }

  if (!text) {
    res.status(400).json({ error: "Text is required." });
    return;
  }

  if (text.length > 500) {
    res.status(400).json({ error: "Text must be 500 characters or fewer." });
    return;
  }

  try {
    const elevenLabsResponse = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "xi-api-key": apiKey
        },
        body: JSON.stringify({
          text,
          model_id: modelId
        })
      }
    );

    if (!elevenLabsResponse.ok) {
      const errorText = await elevenLabsResponse.text();
      res.status(elevenLabsResponse.status).json({
        error: "ElevenLabs request failed.",
        detail: errorText.slice(0, 400)
      });
      return;
    }

    const audio = Buffer.from(await elevenLabsResponse.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "no-store");
    res.send(audio);
  } catch (error) {
    res.status(502).json({
      error: "Could not reach ElevenLabs.",
      detail: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

app.use("/api", api);

if (isProduction) {
  app.use(express.static("dist"));
  app.get(/.*/, (_, res) => res.sendFile(new URL("./dist/index.html", import.meta.url).pathname));
} else {
  const { createServer } = await import("vite");
  const vite = await createServer({
    server: { middlewareMode: true, host: "0.0.0.0" },
    appType: "spa"
  });
  app.use(vite.middlewares);
}

app.listen(port, "0.0.0.0", () => {
  console.log(`Village Raid Builder running at http://localhost:${port}`);
});
