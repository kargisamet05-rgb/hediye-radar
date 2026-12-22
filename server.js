import express from "express";

const app = express();

app.use(express.json());
app.use(express.static(process.cwd()));

app.get("/api/status", (req, res) => {
  res.json({
    status: "online",
    app: "hediye-radar"
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Hediye Radar çalışıyor: ${PORT}`);
});
