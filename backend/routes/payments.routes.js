const express = require("express")
const router = express.Router()

const {
  createPayment,
  getPayments,
  getPaymentById,
  deletePayment,
  getMyPayments,
} = require("../controllers/payments.controller")

const verifyToken = require("../middleware/verifyToken")
const adminOnly = require("../middleware/adminOnly")

// Resident: create payment (pay-now flow) - secure via verifyToken + ownership check in service
router.post("/", verifyToken, createPayment)

// Admin: list all payments (optional filter via ?payment_mode=...)
router.get("/", verifyToken, adminOnly, getPayments)

// Resident: see own payments
router.get("/my", verifyToken, getMyPayments)

// Admin: manage payments
router.get("/:id", verifyToken, adminOnly, getPaymentById)
router.delete("/:id", verifyToken, adminOnly, deletePayment)

module.exports = router