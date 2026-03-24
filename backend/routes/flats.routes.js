const express = require("express")
const router = express.Router()

const flatsController=require("../controllers/flats.controllers")
const verifyToken=require("../middleware/verifyToken")
const adminOnly=require("../middleware/adminOnly")

router.post("/",verifyToken,adminOnly,flatsController.createFlat)
router.get("/",verifyToken,adminOnly,flatsController.getFlats)
router.get("/my",verifyToken,flatsController.getMyFlat)
router.get("/:id",verifyToken,adminOnly,flatsController.getFlatById)
router.put("/:id",verifyToken,adminOnly,flatsController.updateFlat)
router.delete("/:id",verifyToken,adminOnly,flatsController.deleteFlat)

module.exports=router