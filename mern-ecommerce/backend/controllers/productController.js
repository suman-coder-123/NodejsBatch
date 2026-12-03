const Product = require("../models/Product");

exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch products" });
  }
};

// Demo endpoint only. Protect with admin authentication before production.
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, image, category, stock } = req.body;
    if (!name || !Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({ message: "Valid name and price are required" });
    }
    const product = await Product.create({
      name, description, price: Number(price), image, category,
      stock: stock === undefined ? 0 : Number(stock)
    });
    res.status(201).json({ success: true, product });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
