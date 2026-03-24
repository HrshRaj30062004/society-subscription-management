const pool = require("../config/db");

const createSubscriptionsService = async (flat_id, plan_id, billing_month, amount) => {
  try {
    const result = await pool.query(
      `INSERT INTO monthly_subscriptions
        (flat_id, plan_id, billing_month, amount)
       SELECT
        $1,
        $2,
        date_trunc('month', $3::date)::date,
        $4
       WHERE NOT EXISTS (
         SELECT 1
         FROM monthly_subscriptions
         WHERE flat_id = $1
           AND date_trunc('month', billing_month AT TIME ZONE 'Asia/Kolkata')::date
               = date_trunc('month', $3::date)::date
       )
       RETURNING *`,
      [flat_id, plan_id, billing_month, amount]
    );

    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

// Resident: my subscriptions
const getMySubscriptionsService = async (resident_id) => {
  try {
    const result = await pool.query(
      `SELECT
          ms.subscription_id,
          f.flat_number,
          to_char(
            date_trunc('month', ms.billing_month AT TIME ZONE 'Asia/Kolkata'),
            'YYYY-MM-01'
          ) AS billing_month,
          ms.amount,
          ms.status
       FROM monthly_subscriptions ms
       JOIN flats f ON ms.flat_id = f.flat_id
       JOIN residents r ON r.flat_id = f.flat_id
       WHERE r.resident_id = $1
       ORDER BY billing_month DESC`,
      [resident_id]
    );

    return result.rows;
  } catch (err) {
    throw err;
  }
};

// Admin: all subscriptions
const getSubscriptionsService = async () => {
  try {
    const result = await pool.query(
      `SELECT
          ms.subscription_id,
          f.flat_number,
          to_char(
            date_trunc('month', ms.billing_month AT TIME ZONE 'Asia/Kolkata'),
            'YYYY-MM-01'
          ) AS billing_month,
          ms.amount,
          ms.status
       FROM monthly_subscriptions ms
       JOIN flats f ON ms.flat_id = f.flat_id
       ORDER BY billing_month DESC`
    );

    return result.rows;
  } catch (err) {
    throw err;
  }
};

// By id
const getSubscriptionByIdService = async (id) => {
  try {
    const result = await pool.query(
      `SELECT
          ms.subscription_id,
          f.flat_number,
          to_char(
            date_trunc('month', ms.billing_month AT TIME ZONE 'Asia/Kolkata'),
            'YYYY-MM-01'
          ) AS billing_month,
          ms.amount,
          ms.status
       FROM monthly_subscriptions ms
       JOIN flats f ON ms.flat_id = f.flat_id
       WHERE ms.subscription_id = $1`,
      [id]
    );

    return result.rows[0];
  } catch (err) {
    throw err;
  }
};

//TO update subscription
const updateSubscriptionService = async (id, amount, status) => {
    try {
        const result = await pool.query(
            `UPDATE monthly_subscriptions
            SET amount=$1, status=$2
            WHERE subscription_id=$3
            RETURNING *`,
            [amount, status, id]
        )

        return result.rows[0]
    } catch (err) {
        throw err
    }
}

//To Delete Subscriptions
const deleteSubscriptionService = async (id) => {
    try {
        const paymentCheck = await pool.query(
            `SELECT 1 FROM payments WHERE subscription_id = $1`,
            [id]
        )

        if (paymentCheck.rows.length > 0) {
            throw {
                status: 400,
                message: "Cannot delete subscription with existing payments"
            }
        }

        const result = await pool.query(
            `DELETE FROM monthly_subscriptions
             WHERE subscription_id = $1
             RETURNING *`,
            [id]
        )

        if (result.rows.length === 0) {
            throw {
                status: 404,
                message: "Subscription not found"
            }
        }

        return {
            success: true,
            message: "Subscription deleted successfully"
        }

    } catch (err) {
        throw err
    }
}

const markAsPaidService = async (id) => {
    try {
        const result = await pool.query(
            `UPDATE monthly_subscriptions
            SET status ='PAID',
                paid_at=NOW()
            WHERE subscription_id=$1
            RETURNING *`,
            [id]
        )

        if (result.rows.length === 0) {
            throw {
                status: 404,
                message: "Subscription not found"
            }
        }

        return {
            success: true,
            message: "Marked as paid",
            data: result.rows[0]
        }

    } catch (err) {
        throw err
    }
}

const generateMonthlySubscriptionsService = async (billing_month) => {
  try {
    if (!billing_month) throw { status: 400, message: "billing_month required" };

    await pool.query(
      `INSERT INTO monthly_subscriptions
         (flat_id, plan_id, billing_month, amount, status)
       SELECT
         f.flat_id,
         sp.plan_id,
         date_trunc('month', $1::date)::date,
         sp.monthly_amount,
         'PENDING'
       FROM flats f
       JOIN subscription_plans sp ON f.flat_type = sp.flat_type
       WHERE NOT EXISTS (
         SELECT 1
         FROM monthly_subscriptions ms
         WHERE ms.flat_id = f.flat_id
           AND date_trunc('month', ms.billing_month AT TIME ZONE 'Asia/Kolkata')::date
               = date_trunc('month', $1::date)::date
       )`,
      [billing_month]
    );

    return { success: true, message: "Subscriptions generated" };
  } catch (err) {
    throw err;
  }
};

module.exports = {
  createSubscriptionsService,
  getSubscriptionsService,
  getSubscriptionByIdService,
  updateSubscriptionService,
  deleteSubscriptionService,
  getMySubscriptionsService,
  markAsPaidService,
  generateMonthlySubscriptionsService,
};