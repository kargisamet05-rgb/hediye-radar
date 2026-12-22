
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { TikTokLiveConnection, WebcastEvent } from "tiktok-live-connector";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.static(__dirname));
app.use(express.json());

let connection = null;
let liveData = {
  connected: false,
  username: "",
  totalCoin: 0,
  gifts: [],
  senders: {}
};

app.get("/api/status", (req, res) => {
  res.json({ online: true, app: "hediye-radar" });
});

app.get("/api/live-data", (req, res) => {
  res.json(liveData);
});

app.post("/api/connect", async (req, res) => {
  try {
    const username = String(req.body.username || "")
      .replace("@", "").trim();

    if (!/^[a-zA-Z0-9._]{1,30}$/.test(username)) {
      return res.status(400).json({
        error: "Geçerli TikTok kullanıcı adı gir."
      });
    }

    if (connection) {
      await connection.disconnect().catch(() => {});
    }

    liveData = {
      connected: false,
      username,
      totalCoin: 0,
      gifts: [],
      senders: {}
    };

    connection = new TikTokLiveConnection(username, {
      enableExtendedGiftInfo: true
    });

    connection.on(WebcastEvent.GIFT, (data) => {
      if (data.giftType === 1 && !data.repeatEnd) return;

      const user =
        data.user?.uniqueId ||
        data.user?.displayId ||
        "Bilinmeyen";

      const gift = data.extendedGiftInfo || {};
      const name = gift.name || data.giftName || "Hediye";
      const coin = Number(gift.diamond_count || 0);
      const count = Number(data.repeatCount || 1);
      const total = coin * count;

      if (total <= 0) return;

      liveData.totalCoin += total;

      liveData.senders[user] =
        (liveData.senders[user] || 0) + total;

      liveData.gifts.unshift({
        user,
        name,
        coin: total
      });

      liveData.gifts = liveData.gifts.slice(0, 100);
    });

    await connection.connect();

    liveData.connected = true;

    res.json({
      success: true,
      username
    });

  } catch (error) { console.error("TIKTOK HATASI:", error);
    liveData.connected = false;

    res.status(500).json({
      error: "Bağlantı kurulamadı. Kullanıcı canlı yayında mı?"
    });
  }
});

app.post("/api/disconnect", async (req, res) => {
  if (connection) {
    await connection.disconnect().catch(() => {});
    connection = null;
  }

  liveData.connected = false;

  res.json({ success: true });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("Hediye Radar çalışıyor: " + PORT);
});
