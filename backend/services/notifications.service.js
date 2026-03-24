const pool = require("../config/db")

// resolve admins.admin_id from resident_id (token often contains resident_id)
const getAdminIdByResidentIdService = async (resident_id) => {
    const r = await pool.query(
        `SELECT admin_id
         FROM admins
         WHERE resident_id = $1`,
        [resident_id]
    )
    return r.rows[0]?.admin_id ?? null
}

//TO create notifications
const createNotificationsService = async (admin_id, title, message) => {
    try {
        const cleanTitle = String(title ?? "").trim()
        const cleanMessage = String(message ?? "").trim()

        if (!cleanTitle || !cleanMessage) {
            const err = new Error("Title and message are required")
            err.status = 400
            throw err
        }

        // Save to Database
        const result = await pool.query(
            `
            INSERT INTO notifications (created_by_admin, title, message)
            VALUES ($1, $2, $3)
            RETURNING *
            `,
            [admin_id, cleanTitle, cleanMessage]
        )
        

        return {
            message: "Notification sent successfully",
            notification: result.rows[0]
        }

    } catch (err) {
        throw err
    }
}

//TO get all notifications
const getNotificationsService = async () => {
    try {
        const result = await pool.query(
            `SELECT n.notification_id,
            n.title,
            n.message,
            n.created_at
            FROM notifications n
            ORDER BY n.created_at DESC`
        )

        return result.rows
    } catch (err) {
        throw err
    }
}

//send notifications to residents
const sendNotificationsService = async (notification_id, residents_ids) => {
    try {
        for (let resident_id of residents_ids) {
            await pool.query(
                `INSERT INTO notification_recipients
                (notification_id,resident_id)
                VALUES($1,$2)`,
                [notification_id, resident_id]
            )
        }

        return { message: "Notification sent" }
    } catch (err) {
        throw err
    }
}

//get notifications for resident
const getResidentNotificationsService = async (resident_id) => {
    try {
        const result = await pool.query(
            `SELECT
                nr.id,
                n.title,
                n.message,
                nr.is_read,
                n.created_at
            FROM notification_recipients nr
            JOIN notifications n
            ON nr.notification_id=n.notification_id
            WHERE nr.resident_id=$1
            ORDER BY n.created_at DESC`,
            [resident_id]
        )

        return result.rows
    } catch (err) {
        throw err
    }
}

module.exports = {
    createNotificationsService,
    getNotificationsService,
    sendNotificationsService,
    getResidentNotificationsService,

    // ✅ export resolver
    getAdminIdByResidentIdService
}