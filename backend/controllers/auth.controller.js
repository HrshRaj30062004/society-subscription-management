const {
    registerService,
    loginService,
    updateUserProfileService,
    updateUserPasswordService,
    getUserProfileService
} = require("../services/auth.service")

const register = async (req, res) => {
    try {
        const { flat_id, name, email, phone, password } = req.body

        const response = await registerService(
            flat_id,
            name,
            email,
            phone,
            password
        )

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//TO login resident
const login = async (req, res) => {
    try {
        const { email, password } = req.body

        const response = await loginService(email, password)

        res.json(response)
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message
        })
    }
}

const updateUserProfile = async (req, res) => {
    try {
        const resident_id = req.user.resident_id
        const { phone } = req.body

        const response = await updateUserProfileService(resident_id, phone)

        res.json(response)
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        })
    }
}

const updateUserPassword = async (req, res) => {
    try {
        const resident_id = req.user.resident_id
        const { old_password, new_password } = req.body

        const response = await updateUserPasswordService(
            resident_id,
            old_password,
            new_password
        )

        res.json(response)
    } catch (err) {
        res.status(err.status || 500).json({
            success: false,
            message: err.message
        })
    }
}

const getUserProfile = async (req, res) => {
    try {
        const resident_id = req.user.resident_id
        const response = await getUserProfileService(resident_id)
        res.json(response)
    } catch (err) {
        res.status(err.status || 500).json({ message: err.message })
    }
}

module.exports = {
    register,
    login,
    updateUserProfile,
    updateUserPassword,
    getUserProfile,
}