const express = require('express');
const router = express.Router();
const { register, login, verifyEmail, resendVerificationEmail } = require('../../controllers/authController');
const { authenticate } = require('../../middlewares/auth');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Email verification routes
router.get('/verify/:verificationToken', verifyEmail);
router.post('/verify', resendVerificationEmail);

// Protected routes example (if needed)
router.get('/me', authenticate, (req, res) => {
  res.status(200).json({
    user: {
      id: req.user._id,
      email: req.user.email,
      subscription: req.user.subscription,
    },
  });
});

module.exports = router;
