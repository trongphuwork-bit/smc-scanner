const express = require("express");
const { scanSymbol } = require("./scanner");

const app = express();
app.use(express.static("public"));

const SYMBOLS = ["BTCUSDT", "ETHUSDT", "SOLUSDT"];
const TIMEFRAMES = ["1h", "15m"];

app.get("/scan", async (req, res) => {
  try {
    let results = [];
    for (let symbol of SYMBOLS) {
      for (let tf of TIMEFRAMES) {
        const signal = await scanSymbol(symbol, tf);
        if (signal) results.push(signal);
      }
    }
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log("🚀 Server running at http://localhost:" + PORT)
);
