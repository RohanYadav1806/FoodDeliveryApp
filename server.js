const express = require("express");
const colors = require("colors");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");
const path = require("path");
const fs = require("fs");
const connectDb = require("./config/db");

// Load environment configuration and connect to MongoDB.
dotenv.config();
connectDb();

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Keep the existing API routes unchanged.
app.use("/api/v1/test", require("./routes/testRoutes"));
app.use("/api/v1/auth", require("./routes/authRoute"));
app.use("/api/v1/user", require("./routes/userRoutes"));
app.use("/api/v1/resturant", require("./routes/resturantRoutes"));
app.use("/api/v1/category", require("./routes/categoryRoutes"));
app.use("/api/v1/food", require("./routes/foodRoutes"));
app.use("/api/v1/order", require("./routes/orderRoutes"));

// Keep API misses as JSON responses instead of returning the React index page.
app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "API endpoint not found" });
});

// The React production build is served by Express. In development, Vite serves
// the React app separately and proxies /api requests to this server.
const clientDist = path.join(__dirname, "client", "dist");
const legacyPublic = path.join(__dirname, "public");
const imagesDirectory = path.join(__dirname, "images");
if (fs.existsSync(imagesDirectory)) {
  app.use("/images", express.static(imagesDirectory));
}
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
} else if (fs.existsSync(legacyPublic)) {
  app.use(express.static(legacyPublic));
}

app.get("*", (req, res) => {
  const reactIndex = path.join(clientDist, "index.html");
  if (fs.existsSync(reactIndex)) return res.sendFile(reactIndex);
  const oldIndex = path.join(legacyPublic, "index.html");
  if (fs.existsSync(oldIndex)) return res.sendFile(oldIndex);
  return res.status(503).send("Frontend not built. Run npm run build.");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`.white.bgMagenta);
});
