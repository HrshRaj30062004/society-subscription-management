const pool = require("../config/db");

//For Resident Dashboard
const getResidentDashboardService = async (resident_id) => {
  try {
    // 1) Get flat info (flat_id, flat_number, block)
    const flatResult = await pool.query(
      `SELECT r.flat_id, f.flat_number, f.block
       FROM residents r
       JOIN flats f ON f.flat_id = r.flat_id
       WHERE r.resident_id = $1`,
      [resident_id]
    );

    if (flatResult.rows.length === 0) {
      const err = new Error("Resident not found");
      err.status = 404;
      throw err;
    }

    const { flat_id, flat_number, block } = flatResult.rows[0];

    // 2) Subscription summary
    const summaryResult = await pool.query(
      `SELECT 
                COALESCE(SUM(ms.amount),0) as total_due,
                COALESCE(SUM(CASE WHEN ms.status='PAID' THEN ms.amount END),0) as total_paid,
                COALESCE(SUM(CASE WHEN ms.status!='PAID' THEN ms.amount END),0) as pending_amount,
                COUNT(CASE WHEN ms.status='PENDING' THEN 1 END) as overdue_count
             FROM monthly_subscriptions ms
             WHERE ms.flat_id=$1`,
      [flat_id]
    );

    const summary = {
      total_due: summaryResult.rows[0].total_due,
      total_paid: summaryResult.rows[0].total_paid,
      pending_amount: summaryResult.rows[0].pending_amount,
      overdue_count: summaryResult.rows[0].overdue_count,
    };

    return {
      success: true,
      data: {
        ...summary,
        flat_number,
        block,
      },
    };
  } catch (err) {
    throw err;
  }
};


// For Admin Dashboard
const getAdminDashboardService = async (year) => {
    try {
        const y = Number(year) || new Date().getFullYear();

        // 1. Total flats
        const flatsResult = await pool.query(
            `SELECT COUNT(*) as total_flats FROM flats`
        );

        // 2. Total collection
        const collectionResult = await pool.query(
            `SELECT COALESCE(SUM(amount),0) as total_collection FROM payments`
        );

        // 3. Pending amount
        const pendingResult = await pool.query(
            `SELECT COALESCE(SUM(amount),0) as pending_amount
             FROM monthly_subscriptions
             WHERE status != 'PAID'`
        );

        // 4. Recent payments (keep this for the right-side list)
        const paymentsResult = await pool.query(
            `SELECT amount, payment_date
             FROM payments
             ORDER BY payment_date DESC
             LIMIT 5`
        );

        // 5. Monthly collection (Jan -> Dec for a given year)
        // IMPORTANT: Group by billing_month (subscription month), not payment_date.
        const monthlyResult = await pool.query(
            `
            WITH months AS (
              SELECT generate_series(
                make_date($1, 1, 1),
                make_date($1, 12, 1),
                interval '1 month'
              )::date AS month_start
            ),
            collections AS (
              SELECT date_trunc('month', ms.billing_month)::date AS month_start,
                     COALESCE(SUM(p.amount), 0)                AS collection
              FROM payments p
              JOIN monthly_subscriptions ms
                ON p.subscription_id = ms.subscription_id
              WHERE ms.billing_month >= make_date($1, 1, 1)
                AND ms.billing_month <  make_date($1, 1, 1) + interval '1 year'
              GROUP BY 1
            )
            SELECT to_char(m.month_start, 'FMMon') AS month,
                   COALESCE(c.collection, 0)      AS collection
            FROM months m
            LEFT JOIN collections c USING (month_start)
            ORDER BY m.month_start;
            `,
            [y]
        );

        return {
            success: true,
            data: {
                total_flats: flatsResult.rows[0].total_flats,
                total_collection: collectionResult.rows[0].total_collection,
                pending_amount: pendingResult.rows[0].pending_amount,
                recent_payments: paymentsResult.rows,
                monthly_collection: monthlyResult.rows, // <-- add this
                year: y
            }
        };
    } catch (err) {
        throw err;
    }
};

const getMonthlyRecordsService = async (month, year) => {
    try {
        if (!month || !year) {
            throw {
                status: 400,
                message: "Month and year are required"
            }
        }

        const monthInt = parseInt(month)

        const startDate = `${year}-${month.padStart(2, '0')}-01`

        let endYear = year
        let endMonth = monthInt + 1

        if (endMonth === 13) {
            endMonth = 1
            endYear = parseInt(year) + 1
        }

        const endDate = `${endYear}-${String(endMonth).padStart(2, '0')}-01`

        const result = await pool.query(
            `SELECT 
                f.flat_number,
                r.name,
                ms.amount,
                ms.status
             FROM monthly_subscriptions ms
             JOIN flats f ON ms.flat_id = f.flat_id
             JOIN residents r ON f.flat_id = r.flat_id
             WHERE ms.billing_month >= $1
             AND ms.billing_month < $2
             ORDER BY f.flat_number`,
            [startDate, endDate]
        )

        return {
            success: true,
            data: result.rows
        }

    } catch (err) {
        throw err
    }
}

// Reports
const getReportsService = async (month, year) => {
    try {
        if (!month || !year) {
            throw {
                status: 400,
                message: "Month and year are required"
            }
        }

        const monthInt = parseInt(month)

        const startDate = `${year}-${month.padStart(2, '0')}-01`

        let endYear = year
        let endMonth = monthInt + 1

        if (endMonth === 13) {
            endMonth = 1
            endYear = parseInt(year) + 1
        }

        const endDate = `${endYear}-${String(endMonth).padStart(2, '0')}-01`

        // 1. Total collection
        const collectionResult = await pool.query(
            `SELECT COALESCE(SUM(p.amount),0) as total_collection
             FROM payments p
             JOIN monthly_subscriptions ms
             ON p.subscription_id = ms.subscription_id
             WHERE ms.billing_month >= $1
             AND ms.billing_month < $2`,
            [startDate, endDate]
        )

        // 2. Pending amount
        const pendingResult = await pool.query(
            `SELECT COALESCE(SUM(ms.amount),0) as pending_amount
             FROM monthly_subscriptions ms
             WHERE ms.billing_month >= $1
             AND ms.billing_month < $2
             AND ms.status != 'PAID'`,
            [startDate, endDate]
        )

        // 3. Payment mode breakdown
        const breakdownResult = await pool.query(
            `SELECT p.payment_mode, COALESCE(SUM(p.amount),0) as total
             FROM payments p
             JOIN monthly_subscriptions ms
             ON p.subscription_id = ms.subscription_id
             WHERE ms.billing_month >= $1
             AND ms.billing_month < $2
             GROUP BY p.payment_mode`,
            [startDate, endDate]
        )

        const breakdown = {}
        breakdownResult.rows.forEach(row => {
            breakdown[row.payment_mode] = row.total
        })

        return {
            success: true,
            data: {
                total_collection: collectionResult.rows[0].total_collection,
                pending_amount: pendingResult.rows[0].pending_amount,
                payment_mode_breakdown: breakdown
            }
        }

    } catch (err) {
        throw err
    }
}

module.exports = {
    getResidentDashboardService,
    getAdminDashboardService,
    getMonthlyRecordsService,
    getReportsService,
};