const {
    createNotificationsService,
    getNotificationsService,
    sendNotificationsService,
    getResidentNotificationsService,
    getAdminIdByResidentIdService
} = require("../services/notifications.service")

//TO create notifications
const createNotifications = async (req, res) => {
    try {
        const { title, message } = req.body

        // token might carry admin_id OR just resident_id
        let admin_id = req.user?.admin_id ?? req.user?.id ?? null

        if (!admin_id) {
            const resident_id = req.user?.resident_id
            if (!resident_id) return res.status(401).json({ error: "Unauthorized" })

            admin_id = await getAdminIdByResidentIdService(resident_id)
        }

        if (!admin_id) return res.status(403).json({ error: "Admin not found" })

        const response = await createNotificationsService(admin_id, title, message)
        res.json(response)

    } catch (err) {
        res.status(err.status || 500).json({ error: err.message })
    }
}

//TO get all notifications
const getNotifications = async (req, res) => {
    try {
        const response = await getNotificationsService()
        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//send notifications to residents
const sendNotifications = async (req, res) => {
    try {
        const { notification_id, residents_ids } = req.body

        const response = await sendNotificationsService(notification_id, residents_ids)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//get notifications for resident
const getResidentNotifications = async (req, res) => {
    try {
        const { resident_id } = req.params

        const response = await getResidentNotificationsService(resident_id)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

module.exports = {
    createNotifications,
    getNotifications,
    sendNotifications,
    getResidentNotifications
}