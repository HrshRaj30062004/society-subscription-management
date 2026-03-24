const express = require("express")
const router = express.Router()

const subscriptionsController = require("../controllers/subscriptions.controller")
const verifyToken=require("../middleware/verifyToken")
const adminOnly=require("../middleware/adminOnly")

router.post("/",verifyToken,adminOnly, subscriptionsController.createSubscriptions)

router.get("/",verifyToken,adminOnly, subscriptionsController.getSubscriptions)

router.get("/my",verifyToken,subscriptionsController.getMySubscriptions)

router.get("/:id", verifyToken,adminOnly, subscriptionsController.getSubscriptionById)

router.put("/:id/markPaid", verifyToken,adminOnly, subscriptionsController.markAsPaid)

router.put("/:id",verifyToken,adminOnly, subscriptionsController.updateSubscription)

router.post("/admin/generate-subscriptions", verifyToken,adminOnly, subscriptionsController.generateMonthlySubscriptions)

router.delete("/:id",verifyToken,adminOnly, subscriptionsController.deleteSubscription)


module.exports=router