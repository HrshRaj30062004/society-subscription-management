const express = require("express")
const router = express.Router()

const authController=require("../controllers/auth.controller")
const verifyToken=require("../middleware/verifyToken")
const adminOnly=require("../middleware/adminOnly")

router.post("/register", verifyToken, adminOnly, authController.register)

router.post("/login", authController.login)

router.get("/profile", verifyToken, authController.getUserProfile)

router.put("/profile", verifyToken, authController.updateUserProfile)

router.put("/profile/password", verifyToken, authController.updateUserPassword)

module.exports = router