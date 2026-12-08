
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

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

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return res.status(response.status).json({
        message: "Не удалось получить профиль игрока.",
        details: data
      });
    }

    res.json(data);

  } catch (error) {
    res.status(502).json({
      message: "Ошибка подключения к BSInfo API."
    });
  }
});

app.listen(PORT, () => {
  console.log(`drowk1o stats запущен на порту ${PORT}`);
});
