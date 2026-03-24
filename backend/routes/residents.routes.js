const express = require("express")
const router=express.Router()

const residentsController=require("../controllers/residents.controllers.js")
const verifyToken=require("../middleware/verifyToken.js")
const adminOnly = require("../middleware/adminOnly.js")

router.get("/",verifyToken,adminOnly, residentsController.getResidents)

router.get("/:id",verifyToken,adminOnly, residentsController.getResidentById)

router.put("/:id",verifyToken,adminOnly, residentsController.updateResident)

router.delete("/:id",verifyToken,adminOnly, residentsController.deleteResident)

module.exports=router
