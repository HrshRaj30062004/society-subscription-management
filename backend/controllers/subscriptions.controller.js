const {
    createSubscriptionsService,
    getSubscriptionsService,
    getSubscriptionByIdService,
    updateSubscriptionService,
    deleteSubscriptionService,
    getMySubscriptionsService,
    markAsPaidService,
    generateMonthlySubscriptionsService
} = require("../services/subscriptions.service")

//Create subscriptions
const createSubscriptions = async (req, res) => {
    try {
        const { flat_id, plan_id, billing_month, amount } = req.body

        const response = await createSubscriptionsService(
            flat_id,
            plan_id,
            billing_month,
            amount
        )

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//To get all subscriptions
const getSubscriptions = async (req, res) => {
    try {
        const response = await getSubscriptionsService()

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//TO get subscription by Id
const getSubscriptionById = async (req, res) => {
    try {
        const { id } = req.params

        const response = await getSubscriptionByIdService(id)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//TO update subscription
const updateSubscription = async (req, res) => {
    try {
        const { id } = req.params
        const { amount, status } = req.body

        const response = await updateSubscriptionService(id, amount, status)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//To Delete Subscriptions
const deleteSubscription = async (req, res) => {
    try {
        const { id } = req.params

        const response = await deleteSubscriptionService(id)

        res.json(response)
    } catch (err) {
        res.status(err.status || 500).json({
            success: false,
            message: err.message
        })
    }
}

const getMySubscriptions = async (req, res) => {
    try {
        const resident_id = req.user.resident_id

        const response = await getMySubscriptionsService(resident_id)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

const markAsPaid = async (req, res) => {
    try {
        const { id } = req.params

        const response = await markAsPaidService(id)

        res.json(response)
    } catch (err) {
        res.status(err.status || 500).json({
            success: false,
            message: err.message
        })
    }
}

const generateMonthlySubscriptions = async (req, res) => {
    try {
        const { billing_month } = req.body

        const response = await generateMonthlySubscriptionsService(billing_month)

        res.json(response)
    } catch (err) {
        res.status(err.status || 500).json({
            error: err.message
        })
    }
}

module.exports = {
    createSubscriptions,
    getSubscriptions,
    getSubscriptionById,
    updateSubscription,
    deleteSubscription,
    getMySubscriptions,
    markAsPaid,
    generateMonthlySubscriptions
}