const {
    getResidentsService,
    getResidentByIdService,
    updateResidentService,
    deleteResidentService
} = require("../services/resident.service")

//To get all residents
exports.getResidents = async (req, res) => {
    try {
        const response = await getResidentsService()

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//To get resident by id
exports.getResidentById = async (req, res) => {
    try {
        const { id } = req.params

        const response = await getResidentByIdService(id)

        res.json(response)
    } catch (err) {
        res.status(err.status || 500).json({
            message: err.message
        })
    }
}

//To update residents
exports.updateResident = async (req, res) => {
    try {
        const { id } = req.params
        const { name, email, phone } = req.body

        const response = await updateResidentService(id, name, email, phone)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//To delete resident
exports.deleteResident = async (req, res) => {
    try {
        const { id } = req.params

        const response = await deleteResidentService(id)

        res.json(response)
        
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}