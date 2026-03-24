const pool = require("../config/db")
const bcrypt = require("bcrypt")

//to create admin
const createAdminService = async (resident_id, email, auth_provider) => {
    try {
        const result = await pool.query(
            `INSERT INTO admins
            (resident_id,email,auth_provider)
            VALUES ($1,$2,$3)
            RETURNING *`,
            [resident_id, email, auth_provider]
        )

        return result.rows[0]
    } catch (err) {
        throw err
    }
}

const getAdminsService = async () => {
    try {
        const result = await pool.query(
            `SELECT
            a.admin_id,
            r.name,
            r.email,
            r.phone
            FROM admins a
            JOIN residents r
            ON a.resident_id=r.resident_id`
        )

        return result.rows
    } catch (err) {
        throw err
    }
}

//TO get admin by Id
const getAdminByIdService = async (id) => {
    try {
        const result = await pool.query(
            `SELECT * 
            FROM admins
            WHERE admin_id=$1`,
            [id]
        )

        return result.rows[0]
    } catch (err) {
        throw err
    }
}

//TO delete admin
const deleteAdminService = async (id) => {
    try {
        await pool.query(
            `DELETE 
            FROM admins
            WHERE admin_id=$1`,
            [id]
        )

        return { message: "Admin removed" } // ✅ fix typo
    } catch (err) {
        throw err
    }
}

// ✅ allow updating personal details (name + phone)
const updateAdminProfileService = async (resident_id, name, phone) => {
    try {
        const result = await pool.query(
            `UPDATE residents
             SET
               name = COALESCE($1, name),
               phone = COALESCE($2, phone)
             WHERE resident_id = $3
             RETURNING resident_id, name, email, phone`,
            [name ?? null, phone ?? null, resident_id]
        )

        return {
            success: true,
            message: "Admin profile updated",
            profile: result.rows[0]
        }
    } catch (err) {
        throw err
    }
}

const updateAdminPasswordService = async (resident_id, old_password, new_password) => {
    try {
        // Get current password
        const result = await pool.query(
            `SELECT password_hash FROM residents WHERE resident_id = $1`,
            [resident_id]
        )

        const admin = result.rows[0]

        if (!admin) {
            throw {
                status: 404,
                message: "Admin not found"
            }
        }

        // Verify old password
        const isValid = await bcrypt.compare(old_password, admin.password_hash)

        if (!isValid) {
            throw {
                status: 400,
                message: "Incorrect old password"
            }
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(new_password, 10)

        // Update password
        await pool.query(
            `UPDATE residents
             SET password_hash = $1
             WHERE resident_id = $2`,
            [hashedPassword, resident_id]
        )

        return {
            success: true,
            message: "Admin password updated successfully"
        }

    } catch (err) {
        throw err
    }
}

// ✅ resolve resident_id from admin_id (for tokens that only carry admin_id / id)
const getResidentIdByAdminIdService = async (admin_id) => {
  const r = await pool.query(
    `SELECT resident_id
     FROM admins
     WHERE admin_id = $1`,
    [admin_id]
  )
  return r.rows[0]?.resident_id ?? null
}

// ✅ get current admin profile (based on resident_id in token)
const getMyAdminProfileService = async (resident_id) => {
  const result = await pool.query(
    `SELECT
        a.admin_id,
        a.resident_id,
        r.name,
        r.email,
        r.phone
     FROM admins a
     JOIN residents r
       ON a.resident_id = r.resident_id
     WHERE a.resident_id = $1`,
    [resident_id]
  )
  return result.rows[0] ?? null
}

module.exports = {
    createAdminService,
    getAdminsService,
    getAdminByIdService,
    deleteAdminService,
    updateAdminProfileService,
    updateAdminPasswordService,

    // ✅ new export
    getResidentIdByAdminIdService,
    getMyAdminProfileService
}