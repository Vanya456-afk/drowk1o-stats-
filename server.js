import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const API_TOKEN = process.env.BRAWL_API_TOKEN;

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/player/:tag", async (req, res) => {
  if (!API_TOKEN) return res.status(503).json({ message: "На сервере пока не настроен ключ Brawl Stars API." });
  const tag = String(req.params.tag || "").replace(/^#/, "").toUpperCase();
  if (!/^[0289PYLQGRJCUV]+$/.test(tag)) return res.status(400).json({ message: "Неверный тег игрока." });

  try {
    const response = await fetch(`https://api.brawlstars.com/v1/players/%23${encodeURIComponent(tag)}`, {
      headers: { Authorization: `Bearer ${API_TOKEN}` }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = response.status === 404 ? "Игрок с таким тегом не найден." :
        response.status === 403 ? "API отклонил запрос. Проверь ключ и разрешённый IP сервера." :
        "Brawl Stars API вернул ошибку. Попробуй позже.";
      return res.status(response.status).json({ message, details: data });
    }
    res.json(data);
  } catch {
    res.status(502).json({ message: "Не удалось связаться с Brawl Stars API." });
  }
});

app.listen(PORT, () => console.log(`drowk1o stats запущен: http://localhost:${PORT}`));
