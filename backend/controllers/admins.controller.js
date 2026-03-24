const {
    createAdminService,
    getAdminsService,
    getAdminByIdService,
    deleteAdminService,
    updateAdminProfileService,
    updateAdminPasswordService,
    getResidentIdByAdminIdService,
    getMyAdminProfileService,
} = require("../services/admins.service")

async function resolveResidentId(req) {
    // token may have resident_id OR admin_id OR id
    const resident_id = req.user?.resident_id
    if (resident_id) return resident_id

    const admin_id = req.user?.admin_id ?? req.user?.id
    if (!admin_id) return null

    return await getResidentIdByAdminIdService(admin_id)
}

//to create admin
const createAdmin = async (req, res) => {
    try {
        const { resident_id, email, auth_provider } = req.body

        const response = await createAdminService(resident_id, email, auth_provider)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

const getAdmins = async (req, res) => {
    try {
        const response = await getAdminsService()

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//TO get admin by Id
const getAdminById = async (req, res) => {
    try {
        const { id } = req.params

        const response = await getAdminByIdService(id)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//TO delete admin
const deleteAdmin = async (req, res) => {
    try {
        const {id} = req.params

        const response = await deleteAdminService(id)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

// GET /admins/profile
const getMyProfile = async (req, res) => {
    try {
        const resident_id = await resolveResidentId(req)
        if (!resident_id) return res.status(401).json({ success: false, message: "Unauthorized" })

        const profile = await getMyAdminProfileService(resident_id)
        if (!profile) return res.status(404).json({ success: false, message: "Profile not found" })

        return res.json(profile)
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message })
    }
}

// PUT /admins/profile
const updateAdminProfile = async (req, res) => {
    try {
        const resident_id = await resolveResidentId(req)
        if (!resident_id) return res.status(401).json({ success: false, message: "Unauthorized" })

        const { name, phone } = req.body
        const response = await updateAdminProfileService(resident_id, name, phone)
        return res.json(response)
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message })
    }
}

// PUT /admins/profile/password
const updateAdminPassword = async (req, res) => {
    try {
        const resident_id = await resolveResidentId(req)
        if (!resident_id) return res.status(401).json({ success: false, message: "Unauthorized" })

        const old_password = req.body.old_password ?? req.body.oldPassword
        const new_password = req.body.new_password ?? req.body.newPassword

        const response = await updateAdminPasswordService(resident_id, old_password, new_password)
        return res.json(response)
    } catch (err) {
        return res.status(err.status || 500).json({ success: false, message: err.message })
    }
}

module.exports = {
    createAdmin,
    getAdmins,
    getAdminById,
    deleteAdmin,
    updateAdminProfile,
    updateAdminPassword,
    getMyProfile,
    updateAdminProfile,
    updateAdminPassword,
}