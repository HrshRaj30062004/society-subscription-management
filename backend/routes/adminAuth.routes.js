const express = require("express");
const jwt = require("jsonwebtoken");
const passport = require("passport");
const adminOnly = require("../middleware/adminOnly");

// Ensure strategy is registered
require("../config/passport");

const router = express.Router();

function frontendLoginUrl(message) {
  const base = process.env.ADMIN_FRONTEND_LOGIN_URL || "http://localhost:3000/admin/login";
  const url = new URL(base);
  if (message) url.searchParams.set("error", message);
  return url.toString();
}

// Google OAuth Routes
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    prompt: "select_account", // forces account chooser
    // prompt: "consent", // (alternative) forces consent screen
  })
);

router.get("/google/callback", (req, res, next) => {
  passport.authenticate("google", (err, user, info) => {
    if (err) return res.redirect(frontendLoginUrl("Google login error"));
    if (!user) return res.redirect(frontendLoginUrl(info?.message || "Google login failed"));

    const token = jwt.sign(
      {
        admin_id: user.admin_id,
        email: user.email,
        role: "admin",
      },
      process.env.JWT,
      { expiresIn: "7d" }
    );

    const cb = process.env.ADMIN_FRONTEND_CALLBACK_URL || "http://localhost:3000/admin/auth/callback";
    const url = new URL(cb);
    url.searchParams.set("token", token);

    return res.redirect(url.toString());
  })(req, res, next);
});

// Optional logout (session only)
router.post("/logout", (req, res) => {
  req.logout?.(() => {});
  req.session?.destroy?.(() => {});
  res.json({ success: true });
});

module.exports = router;