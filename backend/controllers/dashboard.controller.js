const {
    getResidentDashboardService,
    getAdminDashboardService,
    getMonthlyRecordsService,
    getReportsService
} = require("../services/dashboard.service")

//For Resident Dashboard
const getResidentDashboard = async (req, res) => {
    try {
        const resident_id = req.user.resident_id

        const response = await getResidentDashboardService(resident_id)

        res.json(response)

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        })
    }
}

// For Admin Dashboard
const getAdminDashboard = async (req, res) => {
    try {
        const { year } = req.query; // optional
        const response = await getAdminDashboardService(year);
        res.json(response);
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
}

const getMonthlyRecords = async (req, res) => {
    try {
        const { month, year } = req.query

        const response = await getMonthlyRecordsService(month, year)

        res.json(response)

    } catch (err) {
        res.status(err.status || 500).json({
            success: false,
            message: err.message
        })
    }
}

const getReports = async (req, res) => {
    try {
        const { month, year } = req.query

        const response = await getReportsService(month, year)

        res.json(response)

    } catch (err) {
        res.status(err.status || 500).json({
            success: false,
            message: err.message
        })
    }
}

module.exports = {
    getResidentDashboard,
    getAdminDashboard,
    getMonthlyRecords,
    getReports
}