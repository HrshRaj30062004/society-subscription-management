const express =require("express")
const router = express.Router()

const adminsController=require("../controllers/admins.controller")
const verifyToken=require("../middleware/verifyToken")
const adminOnly=require("../middleware/adminOnly")

router.post("/",verifyToken,adminOnly, adminsController.createAdmin)

router.get("/",verifyToken,adminOnly, adminsController.getAdmins)

// must be BEFORE "/:id"
router.get("/profile", verifyToken, adminOnly, adminsController.getMyProfile)

router.get("/:id",verifyToken,adminOnly, adminsController.getAdminById)

router.put("/profile", verifyToken,adminOnly,adminsController.updateAdminProfile)
router.put("/profile/password", verifyToken,adminOnly, adminsController.updateAdminPassword)

router.delete("/:id",verifyToken,adminOnly, adminsController.deleteAdmin)

module.exports=router