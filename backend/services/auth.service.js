const pool = require("../config/db")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")

const JWT_SECRET = process.env.JWT

//TO register resident
const registerService = async (flat_id, name, email, phone, password) => {
  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO residents
        (flat_id, name, email, phone, password_hash)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING resident_id, email`,
      [flat_id, name, email, phone, hashedPassword]
    );

    console.log("Flat ID recieved:", flat_id)
    
    const updateResult = await pool.query(
      `UPDATE flats
        SET occupancy_status='OCCUPIED'
        WHERE flat_id=$1
        RETURNING flat_id, occupancy_status`,
      [flat_id]
    )

    console.log("Update result:", updateResult.rows)

    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

//TO login resident
const loginService = async (email, password) => {
  try {
    const result = await pool.query(
      `SELECT resident_id, email, password_hash
       FROM residents
       WHERE email = $1`,
      [email]
    );

    const resident = result.rows?.[0];
    if (!resident) {
      throw { status: 401, message: "Invalid email or password" };
    }
    if (!resident.password_hash) {
      throw { status: 400, message: "Password not set for this account" };
    }

    const validPassword = await bcrypt.compare(password, resident.password_hash);
    if (!validPassword) {
      throw { status: 401, message: "Invalid email or password" };
    }

    const token = jwt.sign(
      { resident_id: resident.resident_id, email: resident.email, role: "resident" },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    return { token, resident_id: resident.resident_id, email: resident.email };
  } catch (err) {
    throw err;
  }
};

const updateUserProfileService = async (resident_id, phone) => {
    try {
        await pool.query(
            `UPDATE residents
            SET phone=$1
            WHERE resident_id=$2`,
            [phone, resident_id]
        )

        return {
            success: true,
            message: "Profile updated"
        }
    } catch (err) {
        throw err
    }
};

const updateUserPasswordService = async (resident_id, old_password, new_password) => {
  try {
    const result = await pool.query(
      `SELECT password_hash
       FROM residents
       WHERE resident_id = $1`,
      [resident_id]
    );

    const user = result.rows?.[0];
    if (!user || !user.password_hash) {
      throw { status: 404, message: "User not found" };
    }

    const isValid = await bcrypt.compare(old_password, user.password_hash);
    if (!isValid) {
      throw { status: 400, message: "Incorrect old password" };
    }

    const hashedPassword = await bcrypt.hash(new_password, 10);

    await pool.query(
      `UPDATE residents
       SET password_hash = $1
       WHERE resident_id = $2`,
      [hashedPassword, resident_id]
    );

    return { success: true, message: "Password updated" };
  } catch (err) {
    throw err;
  }
};

const getUserProfileService = async (resident_id) => {
  try {
    const result = await pool.query(
      `SELECT resident_id, name, email, phone
       FROM residents
       WHERE resident_id = $1`,
      [resident_id]
    );

    if (result.rows.length === 0) {
      const err = new Error("User not found");
      err.status = 404;
      throw err;
    }

    return {
      success: true,
      data: result.rows[0],
    };
  } catch (err) {
    throw err;
  }
};

module.exports = {
    registerService,
    loginService,
    updateUserProfileService,
    updateUserPasswordService,
    getUserProfileService,
};