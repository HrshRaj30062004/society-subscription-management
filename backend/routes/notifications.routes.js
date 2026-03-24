const express = require("express")
const router = express.Router()

const notificationController= require("../controllers/notifications.controller")
const verifyToken=require("../middleware/verifyToken")
const adminOnly=require("../middleware/adminOnly")

// Admin can send
router.post("/", verifyToken, adminOnly, notificationController.createNotifications)

// Residents (and admins) can read notifications
router.get("/", verifyToken, notificationController.getNotifications)

module.exports=router