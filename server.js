
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.static(__dirname));
app.use(express.json());

app.get("/api/status", (req, res) => {
  res.json({
    online: true,
    app: "hediye-radar"
  });
});

app.get("/", (req, res) => {
  res.send(`
    <h1>🎁 Hediye Radar</h1>
    <p>Sunucu çalışıyor!</p>
    <p>Durum: Aktif</p>
  `);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Hediye Radar çalışıyor: ${PORT}`);
});
