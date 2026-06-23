const jwt = require('jsonwebtoken');
const { nanoid } = require('nanoid');
const { User, joiRegisterSchema, joiLoginSchema, joiEmailSchema } = require('../models/user');
const { sendVerificationEmail } = require('../config/email');

require('dotenv').config();

// Register user
const register = async (req, res, next) => {
  try {
    const { error } = joiRegisterSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.message });
    }

    const { email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Email is already in use' });
    }

    // Generate verification token
    const verificationToken = nanoid();

    // Create new user
    const newUser = new User({
      email,
      password,
      verificationToken,
      verify: false,
    });

    // Save user to database
    await newUser.save();

    // Send verification email
    try {
      await sendVerificationEmail(email, verificationToken);
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      // Even if email fails, user is created, but we should inform the user
      return res.status(500).json({
        message: 'User registered but verification email could not be sent. Please try resending.',
      });
    }

    res.status(201).json({
      message: 'User registered successfully. Please check your email to verify your account.',
      user: {
        email: newUser.email,
        subscription: newUser.subscription,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Login user
const login = async (req, res, next) => {
  try {
    const { error } = joiLoginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.message });
    }

    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Email or password is wrong' });
    }

    // Check if email is verified
    if (!user.verify) {
      return res.status(403).json({
        message: 'Email not verified. Please check your email for verification link.',
      });
    }

    // Check password
    const isPasswordValid = await user.validPassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Email or password is wrong' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.status(200).json({
      token,
      user: {
        email: user.email,
        subscription: user.subscription,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Verify email
const verifyEmail = async (req, res, next) => {
  try {
    const { verificationToken } = req.params;

    // Find user by verification token
    const user = await User.findOne({ verificationToken });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already verified
    if (user.verify) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update user: set verify to true and clear verification token
    user.verify = true;
    user.verificationToken = null;
    await user.save();

    res.status(200).json({
      message: 'Verification successful',
    });
  } catch (error) {
    next(error);
  }
};

// Resend verification email
const resendVerificationEmail = async (req, res, next) => {
  try {
    const { error } = joiEmailSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.message });
    }

    const { email } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    // Check if already verified
    if (user.verify) {
      return res.status(400).json({ message: 'Verification has already been passed' });
    }

    // Resend verification email
    try {
      await sendVerificationEmail(email, user.verificationToken);
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      return res.status(500).json({
        message: 'Failed to send verification email. Please try again later.',
      });
    }

    res.status(200).json({
      message: 'Verification email sent',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  verifyEmail,
  resendVerificationEmail,
};
