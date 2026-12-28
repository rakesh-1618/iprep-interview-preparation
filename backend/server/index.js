require("dotenv").config();

const express = require("express");
const cors = require("cors");

const questionRoutes = require("../routes/questionRoutes");
const resourceRoutes = require("../routes/resourceRoutes");

const app = express();

const frontendUrl = process.env.FRONTEND_URL || "*";

app.use(cors({
  origin: frontendUrl,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  credentials: true
}));

app.use(express.json());

app.use("/api/questions", questionRoutes);
app.use("/api/resources", resourceRoutes);

app.get("/", (req, res) => {
  res.send("Backend Running");
});

// Run a local server only during local development.
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
