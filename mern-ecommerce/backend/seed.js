require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

const products = [
  {
    name: "Wireless Headphones",
    description: "Comfortable wireless headphones with rich sound.",
    price: 1999,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800",
    category: "Electronics",
    stock: 20
  },
  {
    name: "Smart Watch",
    description: "A modern everyday smartwatch.",
    price: 2499,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800",
    category: "Electronics",
    stock: 15
  },
  {
    name: "Running Shoes",
    description: "Lightweight shoes for everyday running.",
    price: 1499,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800",
    category: "Fashion",
    stock: 10
  },
  {
    name: "Travel Backpack",
    description: "A practical backpack for work and travel.",
    price: 999,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800",
    category: "Accessories",
    stock: 25
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log("Sample products inserted");
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
seed();
