const router = require("express").Router();
const controller = require("../controllers/cartController");

router.get("/", controller.getCart);
router.post("/add", controller.addToCart);
router.put("/update", controller.updateQuantity);
router.delete("/remove/:productId", controller.removeFromCart);

module.exports = router;
