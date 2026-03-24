require("dotenv").config()
const express = require("express")
const cors = require("cors")
const session = require("express-session")

const passport = require("./config/passport")

const flatsRoutes=require("./routes/flats.routes")
const residentRoutes=require("./routes/residents.routes")
const plansRoutes=require("./routes/plans.routes")
const subscriptionRoutes=require("./routes/subscriptions.routes")
const paymentRoutes=require("./routes/payments.routes")
const receiptsRoutes=require("./routes/receipts.routes")
const notificationsRoutes=require("./routes/notifications.routes")
const adminsRoutes=require("./routes/admins.routes")
const authRoutes=require("./routes/auth.routes")
const adminAuthRoutes=require("./routes/adminAuth.routes")
const dashboardRoutes=require("./routes/dashboard.routes")
const app = express()

app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

// Session is mainly for the OAuth handshake. Keep it minimal.
app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev_session_secret_change_me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false, // set true behind HTTPS
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use("/flats", flatsRoutes)
app.use("/residents", residentRoutes)
app.use("/plans",plansRoutes)
app.use("/subscriptions", subscriptionRoutes)
app.use("/payments", paymentRoutes)
app.use("/receipts", receiptsRoutes)
app.use("/notifications",notificationsRoutes)
app.use("/admins",adminsRoutes)
app.use("/auth",authRoutes)
app.use("/admin", adminAuthRoutes)
app.use("/",dashboardRoutes)

app.get("/", (req, res) => {
  res.send("Backend running")
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port
     ${PORT}`)
})

const pool = require("./config/db")

app.get("/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()")
    res.json(result.rows)
  } catch (err) {
    res.status(500).send(err.message)
  }
})