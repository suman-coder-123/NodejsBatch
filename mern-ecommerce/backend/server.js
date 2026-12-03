require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const demoUser = require("./middleware/demoUser");

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());
app.use(demoUser);

app.get("/", (req, res) => res.send("MERN E-commerce API is running"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/cart", require("./routes/cartRoutes"));
app.use("/api/payment", require("./routes/paymentRoutes"));

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`)))
  .catch(error => {
    console.error("Server startup failed:", error);
    process.exit(1);
  });
