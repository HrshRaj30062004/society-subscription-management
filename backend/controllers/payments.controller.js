const {
  createPaymentService,
  getPaymentsService,
  getPaymentByIdService,
  deletePaymentService,
  getMyPaymentsService
} = require("../services/payment.service")

const createPayment = async (req, res) => {
  try {
    const { subscription_id, payment_mode, amount, transaction_id } = req.body

    // derive actor from verified token (do NOT accept recorded_by_admin from client)
    const actor = {
      role: req.user?.role,
      resident_id: req.user?.resident_id ?? null,
      admin_id: req.user?.admin_id ?? null,
    }

    const recorded_by_admin = actor.role === "admin" ? actor.admin_id : null

    const response = await createPaymentService(
      subscription_id,
      payment_mode,
      amount,
      transaction_id,
      recorded_by_admin,
      actor
    )

    res.json(response)
  } catch (err) {
    res.status(err.status || 500).json({
      success: false,
      message: err.message
    })
  }
}

// TO get all payments (admin)
const getPayments = async (req, res) => {
  try {
    const page = Number(req.query.page ?? 1)
    const limit = Number(req.query.limit ?? 10)
    const payment_mode = req.query.payment_mode ? String(req.query.payment_mode) : undefined

    const result = await getPaymentsService(page, limit, payment_mode)
    return res.json(result)
  } catch (err) {
    return res.status(500).json({ message: err.message })
  }
}

//TO get payment by ID
const getPaymentById = async (req, res) => {
    try {
        const { id } = req.params

        const response = await getPaymentByIdService(id)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//TO delete payment
const deletePayment = async (req, res) => {
    try {
        const { id } = req.params

        const response = await deletePaymentService(id)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//Users accessing their own payments only
const getMyPayments = async (req, res) => {
    try {
        const resident_id = req.user.resident_id

        const response = await getMyPaymentsService(resident_id)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

module.exports = {
  createPayment,
  getPayments,
  getPaymentById,
  deletePayment,
  getMyPayments
}