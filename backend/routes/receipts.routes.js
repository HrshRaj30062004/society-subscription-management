const express = require("express")
const router = express.Router()

const receiptsController = require("../controllers/receipts.controller")
const verifyToken=require("../middleware/verifyToken")

const adminOnly = require("../middleware/adminOnly")

router.get("/",verifyToken,adminOnly, receiptsController.getReceipts)

router.get("/my", verifyToken, receiptsController.getMyReceipts)

router.get("/payment/:payment_id",verifyToken,adminOnly, receiptsController.getReceiptByPayment)

router.get("/:id",verifyToken,adminOnly, receiptsController.getReceiptById)

module.exports = router