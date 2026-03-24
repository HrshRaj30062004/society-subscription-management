const pool = require("../config/db")

//Creating new plans
const createPlanService = async (flat_type, monthly_amount, effective_from) => {
    try {
        const result = await pool.query(
            `INSERT INTO subscription_plans (flat_type, monthly_amount, effective_from)
            VALUES ($1,$2,$3)
            RETURNING *`,
            [flat_type, monthly_amount, effective_from]
        )

        return result.rows[0]
    } catch (err) {
        throw err
    }
}

//TO get all plans
const getPlansService = async () => {
    try {
        const result = await pool.query(
            `SELECT * FROM subscription_plans ORDER BY effective_from DESC`
        )

        return result.rows
    } catch (err) {
        throw err
    }
}

//TO get plan by id
const getPlanByIdService = async (id) => {
    try {
        const result = await pool.query(
            `SELECT * FROM subscription_plans WHERE plan_id=$1`,
            [id]
        )

        return result.rows[0]
    } catch (err) {
        throw err
    }
}

//TO Update Plans
const updatePlanService = async (id, monthly_amount) => {
    try {
        const result = await pool.query(
            `UPDATE subscription_plans
            SET monthly_amount=$1
            WHERE plan_id=$2
            RETURNING *`,
            [monthly_amount, id]
        )

        return {
            success: true,
            data: result.rows[0]
        }
    } catch (err) {
        throw err
    }
}

//TO delete a plan
const deletePlanService = async (id) => {
    try {
        //this is to prevent deletion if the plan is used in subscriptions
        const check = await pool.query(
            `SELECT 1 
            FROM monthly_subscriptions 
            WHERE plan_id=$1`,
            [id]
        )

        if (check.rows.length > 0) {
            throw {
                status: 400,
                message: "Cannot delete plan in use"
            }
        }

        await pool.query(
            `DELETE FROM subscription_plans 
            WHERE plan_id=$1`,
            [id]
        )

        return {
            success: true,
            message: "Deleted plan successfully"
        }

    } catch (err) {
        throw err
    }
}

module.exports = {
    createPlanService,
    getPlansService,
    getPlanByIdService,
    updatePlanService,
    deletePlanService
}