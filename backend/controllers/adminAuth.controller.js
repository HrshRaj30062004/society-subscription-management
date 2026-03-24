const { adminLoginService } = require("../services/adminAuth.service")

const adminLogin = async (req, res) => {
    try {
        const { email } = req.body

        const response = await adminLoginService(email)

        res.json(response)

    } catch (err) {
        res.status(err.status || 500).json({
            success: false,
            message: err.message
        })
    }
}

module.exports = { adminLogin }