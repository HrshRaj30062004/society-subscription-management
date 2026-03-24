const pool = require("../config/db")

//To get all residents
const getResidentsService = async () => {
    try {
        const result = await pool.query(
            `SELECT res.*, flt.flat_number
            FROM residents res
            JOIN flats flt ON res.flat_id=flt.flat_id
            ORDER BY res.resident_id`
        )

        return result.rows
    } catch (err) {
        throw err
    }
}

//To get resident by id
const getResidentByIdService = async (id) => {
    try {
        const result = await pool.query(
            `SELECT * FROM residents WHERE resident_id=$1`,
            [id]
        )

        if (result.rows.length === 0) {
            throw {
                status: 404,
                message: "Resident not found"
            }
        }

        return result.rows[0]
    } catch (err) {
        throw err
    }
}

//To update residents
const updateResidentService = async (id, name, email, phone) => {
    try {
        const result = await pool.query(
            `UPDATE residents
            SET name=$1, email=$2, phone=$3
            WHERE resident_id=$4
            RETURNING *`,
            [name, email, phone, id]
        )

        return result.rows[0]
    } catch (err) {
        throw err
    }
}

//To delete resident
const deleteResidentService = async (id) => {
    try {

        const residentResult = await pool.query(
            `SELECT flat_id 
            FROM residents
            WHERE resident_id=$1`,
            [id]
        )

        await pool.query(
            `DELETE FROM residents
             WHERE resident_id=$1`,
            [id]
        )

        const flat_id = residentResult.rows[0].flat_id

         // 3. Check remaining residents in that flat
        const check = await pool.query(
            `SELECT COUNT(*) FROM residents WHERE flat_id=$1`,
            [flat_id]
        )

        // 4. If no residents → mark VACANT
        if (parseInt(check.rows[0].count) === 0) {
            await pool.query(
                `UPDATE flats
                 SET occupancy_status='VACANT'
                 WHERE flat_id=$1`,
                [flat_id]
            )
        }
        return { message: "Resident was deleted successfully" }

    } catch (err) {
        throw err
    }
}

module.exports = {
    getResidentsService,
    getResidentByIdService,
    updateResidentService,
    deleteResidentService
}