const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const pool = require("./db");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL, // e.g. http://localhost:5000/admin/google/callback
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile?.emails?.[0]?.value?.toLowerCase?.() || null;
        if (!email) return done(null, false, { message: "Google account has no email." });

        // Only allow emails present in admins table
        const result = await pool.query(
          "SELECT admin_id, email, auth_provider FROM admins WHERE LOWER(email)=LOWER($1) LIMIT 1",
          [email]
        );

        if (result.rows.length === 0) {
          return done(null, false, { message: "Not authorized as admin." });
        }

        const admin = result.rows[0];

        // Optional: enforce GOOGLE provider if you store it
        if (admin.auth_provider && String(admin.auth_provider).toUpperCase() !== "GOOGLE") {
          return done(null, false, { message: "Admin account is not configured for Google auth." });
        }

        return done(null, { admin_id: admin.admin_id, email: admin.email, role: "admin" });
      } catch (err) {
        return done(err);
      }
    }
  )
);

// Not required if you always use session:false, but harmless to keep.
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

module.exports = passport;