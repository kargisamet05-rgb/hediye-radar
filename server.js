
const express = require("express");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(__dirname));

app.get("/api/status", (req, res) => {
  res.json({
    status: "active",
    app: "Hediye Radar",
    message: "Sunucu çalışıyor!"
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("Hediye Radar sunucusu hazır: " + PORT);
});
