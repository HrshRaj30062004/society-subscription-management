const pool = require("../config/db")

const createPaymentService = async (
  subscription_id,
  payment_mode,
  amount,
  transaction_id,
  recorded_by_admin,
  actor = null
) => {
  const client = await pool.connect()

  try {
    const paymentAmount = Number(amount)

    if (!paymentAmount || paymentAmount <= 0) {
      throw { status: 400, message: "Invalid payment amount" }
    }

    await client.query("BEGIN")

    const subResult = await client.query(
      `SELECT amount, status, flat_id
       FROM monthly_subscriptions
       WHERE subscription_id = $1
       FOR UPDATE`,
      [subscription_id]
    )

    if (subResult.rows.length === 0) {
      await client.query("ROLLBACK")
      throw { status: 404, message: "Subscription not found" }
    }

    const subscription = subResult.rows[0]

    // If resident is paying, ensure subscription belongs to their flat
    if (actor?.role === "resident") {
      const rr = await client.query(
        `SELECT flat_id FROM residents WHERE resident_id = $1`,
        [actor.resident_id]
      )

      if (rr.rows.length === 0) {
        await client.query("ROLLBACK")
        throw { status: 404, message: "Resident not found" }
      }

      const myFlatId = rr.rows[0].flat_id
      if (String(myFlatId) !== String(subscription.flat_id)) {
        await client.query("ROLLBACK")
        throw { status: 403, message: "Not allowed to pay for this subscription" }
      }

      // residents can't claim "recorded_by_admin"
      recorded_by_admin = null
    }

    const subscriptionAmount = Number(subscription.amount)

    if (subscription.status === "PAID") {
      await client.query("ROLLBACK")
      throw { status: 400, message: "Already fully paid" }
    }

    const paidResult = await client.query(
      `SELECT COALESCE(SUM(amount), 0) AS total_paid
       FROM payments
       WHERE subscription_id = $1`,
      [subscription_id]
    )

    const currentPaid = Number(paidResult.rows[0].total_paid)
    const newTotalPaidPreview = currentPaid + paymentAmount

    if (newTotalPaidPreview > subscriptionAmount) {
      await client.query("ROLLBACK")
      throw { status: 400, message: "Overpayment not allowed" }
    }

    const txnId = transaction_id || `TXN-${Date.now()}`

    const paymentResult = await client.query(
      `INSERT INTO payments
       (subscription_id, payment_mode, amount, transaction_id, recorded_by_admin, payment_date)
       VALUES ($1,$2,$3,$4,$5, NOW())
       RETURNING *`,
      [subscription_id, payment_mode, paymentAmount, txnId, recorded_by_admin]
    )

    const payment = paymentResult.rows[0]

    const updatedPaidResult = await client.query(
      `SELECT COALESCE(SUM(amount), 0) AS total_paid
       FROM payments
       WHERE subscription_id = $1`,
      [subscription_id]
    )

    const newTotalPaid = Number(updatedPaidResult.rows[0].total_paid)

    let newStatus = "PENDING"
    let paidAt = null

    if (newTotalPaid >= subscriptionAmount) {
      newStatus = "PAID"
      paidAt = new Date()
    }

    await client.query(
      `UPDATE monthly_subscriptions
       SET status = $1,
           paid_at = $2
       WHERE subscription_id = $3`,
      [newStatus, paidAt, subscription_id]
    )

    const receiptNumber = `RCP-${payment.payment_id}-${Date.now()}`

    const receiptResult = await client.query(
      `INSERT INTO receipts
       (payment_id, receipt_number)
       VALUES ($1,$2)
       RETURNING *`,
      [payment.payment_id, receiptNumber]
    )

    await client.query("COMMIT")

    return {
      success: true,
      payment,
      receipt: receiptResult.rows[0],
      status: newStatus,
    }

  } catch (err) {
    await client.query("ROLLBACK")
    throw err
  } finally {
    client.release()
  }
}

// To get payments
const getPaymentsService = async (page, limit, payment_mode) => {
  try {
    const offset = (page - 1) * limit

    let query = `
      SELECT 
          pmt.payment_id,
          pmt.subscription_id,
          ms.billing_month::text AS billing_month,
          flats.flat_number,
          pmt.amount,
          pmt.payment_mode,
          pmt.payment_date
      FROM payments pmt
      JOIN monthly_subscriptions ms
          ON pmt.subscription_id = ms.subscription_id
      JOIN flats
          ON ms.flat_id = flats.flat_id
    `

    const values = []
    const conditions = []

    if (payment_mode) {
      values.push(payment_mode)
      conditions.push(`pmt.payment_mode = $${values.length}`)
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(" AND ")}`
    }

    values.push(limit, offset)

    query += `
      ORDER BY pmt.payment_date DESC
      LIMIT $${values.length - 1}
      OFFSET $${values.length}
    `

    const result = await pool.query(query, values)

    let countQuery = `SELECT COUNT(*) FROM payments pmt`
    if (conditions.length > 0) {
      countQuery += ` WHERE ${conditions.join(" AND ")}`
    }

    const countResult = await pool.query(
      countQuery,
      values.slice(0, conditions.length)
    )

    return {
      page,
      limit,
      total: parseInt(countResult.rows[0].count),
      data: result.rows,
    }
  } catch (err) {
    throw err
  }
}

const getPaymentByIdService = async (id) => {
  const result = await pool.query(`SELECT * FROM payments WHERE payment_id=$1`, [id])
  return result.rows[0]
}

const deletePaymentService = async (id) => {
  await pool.query(`DELETE FROM payments WHERE payment_id=$1`, [id])
  return { message: "Payment deleted successfully" }
}

const getMyPaymentsService = async (resident_id) => {
  const residentResult = await pool.query(
    `SELECT flat_id
     FROM residents 
     WHERE resident_id=$1`,
    [resident_id]
  )

  const flat_id = residentResult.rows[0].flat_id

  const result = await pool.query(
    `SELECT 
        p.payment_id,
        f.flat_number,
        p.amount,
        p.payment_mode,
        p.transaction_id,
        p.payment_date
    FROM payments p
    JOIN monthly_subscriptions ms
      ON p.subscription_id = ms.subscription_id
    JOIN flats f 
      ON ms.flat_id = f.flat_id
    WHERE ms.flat_id=$1
    ORDER BY p.payment_date DESC`,
    [flat_id]
  )

  return result.rows
}

module.exports = {
  createPaymentService,
  getPaymentsService,
  getPaymentByIdService,
  deletePaymentService,
  getMyPaymentsService,
}