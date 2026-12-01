const express = require("express");
const { registerUser, loginUser } = require("../controllers/authController");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();


// public routes 
router.post("/register" , registerUser);
router.post("/login" , loginUser);


// protected routes 

router.get("/profile" , verifyToken , (req , res) => {
    res.status(200).json({
        message : "welcome , token verified successfully",
        user : req.user
    });
});


module.exports = router;