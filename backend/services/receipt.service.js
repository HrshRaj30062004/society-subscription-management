const pool = require("../config/db")

//To get all receipts
const getReceiptsService = async () => {
    try {
        const result = await pool.query(
            `SELECT
                rec.receipt_id,
                rec.receipt_number,
                rec.generated_at,
                flt.flat_number,
                pt.amount
            FROM receipts rec
            JOIN payments pt
                ON rec.payment_id=pt.payment_id
            JOIN monthly_subscriptions ms
                ON pt.subscription_id=ms.subscription_id
            JOIN flats flt
                ON ms.flat_id=flt.flat_id
            ORDER BY rec.generated_at DESC
            `
        )

        return result.rows
    } catch (err) {
        throw err
    }
}

//TO get receipts by ID
const getReceiptByIdService = async (id) => {
    try {
        const result = await pool.query(
            `SELECT *
            FROM receipts
            WHERE receipt_id=$1`,
            [id]
        )

        return result.rows[0]
    } catch (err) {
        throw err
    }
}


//TO get receipt by payment
const getReceiptByPaymentService = async (payment_id) => {
    try {
        const result = await pool.query(
            `SELECT *
            FROM receipts
            WHERE payment_id=$1`,
            [payment_id]
        )

        return result.rows
    } catch (err) {
        throw err
    }
}

const getMyReceiptsService = async (resident_id) => {
    try {
        const residentResult = await pool.query(
            `SELECT flat_id
            FROM residents 
            WHERE resident_id=$1`,
            [resident_id]
        )

        const flat_id = residentResult.rows[0].flat_id

        const result = await pool.query(
            `SELECT 
                r.receipt_id,
                r.receipt_number,
                f.flat_number,
                p.subscription_id,
                to_char(ms.billing_month, 'YYYY-MM-DD') AS billing_month,
                p.amount,
                p.payment_mode,
                p.payment_date
            FROM receipts r
            JOIN payments p 
                ON r.payment_id = p.payment_id
            JOIN monthly_subscriptions ms
                ON p.subscription_id = ms.subscription_id
            JOIN flats f 
                ON ms.flat_id = f.flat_id
            WHERE ms.flat_id = $1
            ORDER BY p.payment_date DESC`,
            [flat_id]
        )

        return result.rows
    } catch (err) {
        throw err
    }
}

module.exports = {
    getReceiptsService,
    getReceiptByIdService,
    getReceiptByPaymentService,
    getMyReceiptsService,
}