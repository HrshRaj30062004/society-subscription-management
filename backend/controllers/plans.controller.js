const {
    createPlanService,
    getPlansService,
    getPlanByIdService,
    updatePlanService,
    deletePlanService
} = require("../services/plans.service")

//Creating new plans
const createPlan = async (req, res) => {
    try {
        const { flat_type, monthly_amount, effective_from } = req.body

        const response = await createPlanService(
            flat_type,
            monthly_amount,
            effective_from
        )

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//TO get all plans
const getPlans = async (req, res) => {
    try {
        const response = await getPlansService()

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//TO get plan by id
const getPlanById = async (req, res) => {
    try {
        const { id } = req.params

        const response = await getPlanByIdService(id)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//TO Update Plans
const updatePlan = async (req, res) => {
    try {
        const { id } = req.params
        const { monthly_amount } = req.body

        const response = await updatePlanService(id, monthly_amount)

        res.json(response)
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        })
    }
}

//TO delete a plan
const deletePlan = async (req, res) => {
    try {
        const { id } = req.params

        const response = await deletePlanService(id)

        res.json(response)
    } catch (err) {
        res.status(err.status || 500).json({
            success: false,
            message: err.message
        })
    }
}

module.exports = {
    createPlan,
    getPlans,
    getPlanById,
    updatePlan,
    deletePlan
}