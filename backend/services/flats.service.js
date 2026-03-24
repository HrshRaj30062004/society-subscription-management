const pool = require("../config/db");

//Flat creation
const createFlatService = async (flat_number, block, flat_type) => {
  try {
    const result = await pool.query(
      `INSERT INTO flats (flat_number, block, flat_type)
       VALUES ($1,$2,$3)
       RETURNING *`,
      [flat_number, block, flat_type]
    );

    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

//Get all flats (only active)
const getFlatsService = async () => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM flats
       WHERE is_active = TRUE
       ORDER BY flat_number`
    );

    return result.rows;
  } catch (err) {
    throw err;
  }
};

//For getting a single flat (only active)
const getFlatByIdService = async (id) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM flats
       WHERE flat_id=$1 AND is_active = TRUE`,
      [id]
    );

    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

//TO update flat (only active)
const updateFlatService = async (id, flat_number, block, flat_type, occupancy_status) => {
  try {
    const result = await pool.query(
      `UPDATE flats
       SET flat_number=$1, block=$2, flat_type=$3, occupancy_status=$4
       WHERE flat_id=$5 AND is_active = TRUE
       RETURNING *`,
      [flat_number, block, flat_type, occupancy_status, id]
    );

    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

//TO delete a flat 
const deleteFlatService = async (id) => {
  try {
    // Flat must exist and be active
    const flatRes = await pool.query(
      `SELECT flat_id, occupancy_status, is_active
       FROM flats
       WHERE flat_id=$1`,
      [id]
    );

    const flat = flatRes.rows[0];
    if (!flat) {
      const e = new Error("Flat not found");
      e.status = 404;
      throw e;
    }

    if (flat.is_active === false) {
      const e = new Error("Flat is already deactivated");
      e.status = 409;
      throw e;
    }

    // Flat must be VACANT
    if (String(flat.occupancy_status).toUpperCase() !== "VACANT") {
      const e = new Error("Cannot deactivate: flat is not vacant");
      e.status = 409;
      throw e;
    }

    // No residents must be mapped to this flat
    const residentsCountRes = await pool.query(
      `SELECT COUNT(*)::int AS count
       FROM residents
       WHERE flat_id=$1`,
      [id]
    );

    const count = residentsCountRes.rows[0]?.count ?? 0;
    if (count > 0) {
      const e = new Error("Cannot deactivate: residents are still assigned to this flat");
      e.status = 409;
      throw e;
    }

    // 4) Deactivate
    const result = await pool.query(
      `UPDATE flats
       SET is_active = FALSE
       WHERE flat_id=$1 AND is_active = TRUE
       RETURNING *`,
      [id]
    );

    return { message: "Flat deactivated successfully", flat: result.rows[0] };
  } catch (err) {
    throw err;
  }
};

const getMyFlatService = async (resident_id) => {
  try {
    const result = await pool.query(
      `SELECT f.*
       FROM flats f
       JOIN residents r ON r.flat_id=f.flat_id
       WHERE r.resident_id=$1
         AND f.is_active = TRUE`,
      [resident_id]
    );

    return {
      success: true,
      data: result.rows[0],
    };
  } catch (err) {
    throw err;
  }
};

module.exports = {
  createFlatService,
  getFlatsService,
  getFlatByIdService,
  updateFlatService,
  deleteFlatService,
  getMyFlatService,
};