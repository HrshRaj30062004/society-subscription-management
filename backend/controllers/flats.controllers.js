const {
    createFlatService,
    getFlatsService,
    getFlatByIdService,
    updateFlatService,
    deleteFlatService,
    getMyFlatService
} = require("../services/flats.service")

//Flat creation
const createFlat = async (req, res) => {
    try {
        const { flat_number, block, flat_type } = req.body

        const response = await createFlatService(flat_number, block, flat_type)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//Get all flats
const getFlats = async (req, res) => {
    try {
        const response = await getFlatsService()

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//For getting a single flat
const getFlatById = async (req, res) => {
    try {
        const { id } = req.params

        const response = await getFlatByIdService(id)

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//TO update flat
const updateFlat = async (req, res) => {
    try {
        const { id } = req.params
        const { flat_number, block, flat_type, occupancy_status } = req.body

        const response = await updateFlatService(
            id,
            flat_number,
            block,
            flat_type,
            occupancy_status
        )

        res.json(response)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//TO delete a flat (now deactivate)
const deleteFlat = async (req, res) => {
  try {
    const { id } = req.params;

    const response = await deleteFlatService(id);

    res.json(response);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
}

const getMyFlat = async (req, res) => {
    try {
        const resident_id = req.user.resident_id

        const response = await getMyFlatService(resident_id)

        res.json(response)
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        })
    }
}

module.exports = {
    createFlat,
    getFlats,
    getFlatById,
    updateFlat,
    deleteFlat,
    getMyFlat
}