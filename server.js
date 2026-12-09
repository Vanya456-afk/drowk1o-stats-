
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = process.env.PORT || 3000;

const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/api/player/:tag", async (req, res) => {
  const tag = String(req.params.tag || "")
    .replace(/^#/, "")
    .toUpperCase();

  if (!/^[0289PYLQGRJCUV]+$/.test(tag)) {
    return res.status(400).json({
      message: "Неверный тег игрока."
    });
  }

  try {
    const response = await fetch(
      `https://api.bsinfox.com/player/${encodeURIComponent(tag)}`
    );

    const result = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        message: "Ошибка BSInfo API",
        details: result
      });
    }

    const player = result.data || result;

    if (!player || !player.name) {
      return res.status(502).json({
        message: "API вернул неожиданный ответ.",
        details: result
      });
    }

    res.json(player);

  } catch (error) {
    console.error("BSInfo error:", error);

    res.status(502).json({
      message: "Не удалось подключиться к BSInfo API."
    });
  }
});

app.listen(PORT, () => {
  console.log(`drowk1o stats запущен на порту ${PORT}`);
});
