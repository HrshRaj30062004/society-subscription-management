const express =require("express")
const router = express.Router()

const plansController=require("../controllers/plans.controller")
const verifyToken=require("../middleware/verifyToken")
const adminOnly=require("../middleware/adminOnly")

router.post("/",verifyToken,adminOnly, plansController.createPlan)

router.get("/",verifyToken,adminOnly, plansController.getPlans)

router.get("/:id",verifyToken,adminOnly, plansController.getPlanById)

router.put("/:id",verifyToken,adminOnly, plansController.updatePlan)

router.delete("/:id",verifyToken,adminOnly, plansController.deletePlan)

module.exports=router