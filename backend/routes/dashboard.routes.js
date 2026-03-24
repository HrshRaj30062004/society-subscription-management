const express = require("express")
const router = express.Router()

const {getResidentDashboard,getAdminDashboard,getMonthlyRecords,getReports} = require("../controllers/dashboard.controller")

const verifyToken = require("../middleware/verifyToken")
const adminOnly = require("../middleware/adminOnly")

// Resident Dashboard
router.get("/dashboard", verifyToken, getResidentDashboard)

// Admin Dashboard
router.get("/admin/dashboard", verifyToken, adminOnly, getAdminDashboard)

router.get("/admin/monthly-records", verifyToken, adminOnly, getMonthlyRecords)

router.get("/admin/reports", verifyToken, adminOnly, getReports)

module.exports = router