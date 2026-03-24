const pool = require("../config/db")
const jwt = require("jsonwebtoken")

const JWT_SECRET = process.env.JWT

const adminLoginService = async (email) => {
    try {
        // Validate input
        if (!email) {
            throw {
                status: 400,
                message: "Email is required"
            }
        }

        // Check if admin exists
        const result = await pool.query(
            `SELECT resident_id, email, auth_provider
             FROM admins
             WHERE email = $1`,
            [email]
        )

        if (result.rows.length === 0) {
            throw {
                status: 403,
                message: "Access denied. Not an admin"
            }
        }

        const admin = result.rows[0]

        // 3. Check auth provider
        if (admin.auth_provider !== "GOOGLE") {
            throw {
                status: 400,
                message: "Invalid auth provider"
            }
        }

        // 4. Generate JWT
        const token = jwt.sign(
            {
                resident_id: admin.resident_id,
                email: admin.email,
                role: "admin"
            },
            JWT_SECRET,
            { expiresIn: "1d" }
        )

        return {
            success: true,
            token,
            resident_id: admin.resident_id,
            email: admin.email
        }

    } catch (err) {
        throw err
    }
}

module.exports = { adminLoginService }