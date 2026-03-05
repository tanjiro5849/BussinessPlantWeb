const express = require("express");
const cors    = require("cors");
const { sequelize, connectDB } = require("./database/database");

const app = express();

// ── CORS ───────────────────────────────────────────────────────────────────
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ─────────────────────────────────────────────────────────────────
app.use("/api/user",      require("./routes/userRoute"));
app.use("/api/campaigns", require("./routes/campaignRoutes"));
app.use("/api/investments", require("./routes/investmentRouter"));
app.use("/api/wallet", require("./routes/walletRoutes")); // ← NEW

// ── Health check ───────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ message: "Welcome to the Home Page" });
});

// ── Start server ───────────────────────────────────────────────────────────
const startServer = async () => {
  const PORT = process.env.PORT || 3000;
  await connectDB();
  await sequelize.sync({ alter: true });
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT} 🚀`);
  });
};

startServer();