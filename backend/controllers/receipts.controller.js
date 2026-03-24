const {
    getReceiptsService,
    getReceiptByIdService,
    getReceiptByPaymentService,
    getMyReceiptsService
} = require("../services/receipt.service")

//To get all receipts
const getReceipts = async (req, res) => {
    try {
        const response = await getReceiptsService()

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//TO get receipts by ID
const getReceiptById = async (req, res) => {
    try {
        const { id } = req.params

        const response = await getReceiptByIdService(id)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//TO get receipt by payment
const getReceiptByPayment = async (req, res) => {
    try {
        const { payment_id } = req.params

        const response = await getReceiptByPaymentService(payment_id)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

const getMyReceipts = async (req, res) => {
    try {
        const resident_id = req.user.resident_id

        const response = await getMyReceiptsService(resident_id)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

module.exports = {
    getReceipts,
    getReceiptById,
    getReceiptByPayment,
    getMyReceipts
}