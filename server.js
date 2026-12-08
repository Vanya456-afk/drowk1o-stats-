
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const API_TOKEN = process.env.BRAWL_API_TOKEN;

// Главная страница сайта
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Поиск игрока
app.get("/api/player/:tag", async (req, res) => {
    if (!API_TOKEN) {
        return res.status(503).json({
            message: "API-ключ не настроен."
        });
    }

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
            `https://api.brawlstars.com/v1/players/%23${encodeURIComponent(tag)}`,
            {
                headers: {
                    Authorization: `Bearer ${API_TOKEN}`
                }
            }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            return res.status(response.status).json({
                message: response.status === 404
                    ? "Игрок не найден."
                    : "Ошибка Brawl Stars API."
            });
        }

        res.json(data);

    } catch (error) {
        res.status(502).json({
            message: "Ошибка подключения к Brawl Stars API."
        });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log("drowk1o stats запущен!");
});
