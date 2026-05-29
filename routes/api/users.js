const express = require("express");
const path = require("path");
const fs = require("fs").promises;
const multer = require("multer");
const gravatar = require("gravatar");
const _jimp = require("jimp");
const Jimp = _jimp.Jimp || _jimp.default || _jimp;
const { User, joiRegisterSchema } = require("../../models/user");
const auth = require("../../middlewares/auth");
const { login } = require("../../controllers/authController");

const router = express.Router();
const upload = multer({ dest: path.join(process.cwd(), "tmp") });

router.post("/signup", async (req, res, next) => {
  try {
    const { error } = joiRegisterSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.message });
    }

    const { email, password, subscription } = req.body;
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(409).json({ message: "Email in use" });
    }

    const avatarURL = gravatar.url(email, { s: "250", d: "identicon" }, true);
    const newUser = new User({ email, subscription, avatarURL });
    newUser.setPassword(password);
    await newUser.save();

    res.status(201).json({
      user: {
        email: newUser.email,
        subscription: newUser.subscription,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post("/login", login);

router.get("/logout", auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(401).json({ message: "Not authorized" });
    }

    user.token = null;
    await user.save();

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

router.get("/current", auth, async (req, res, next) => {
  try {
    res.status(200).json({
      email: req.user.email,
      subscription: req.user.subscription,
    });
  } catch (error) {
    next(error);
  }
});

router.patch("/", auth, async (req, res, next) => {
  try {
    const { subscription } = req.body;
    const validSubscriptions = ["starter", "pro", "business"];

    if (!validSubscriptions.includes(subscription)) {
      return res.status(400).json({ message: "Invalid subscription type" });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { subscription },
      { new: true },
    );

    res.status(200).json({
      email: user.email,
      subscription: user.subscription,
    });
  } catch (error) {
    next(error);
  }
});

router.patch(
  "/avatars",
  auth,
  upload.single("avatar"),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "File not provided" });
      }

      const { path: tmpPath, originalname } = req.file;
      const fileExtension = path.extname(originalname);
      const fileName = `avatar-${req.user._id}-${Date.now()}${fileExtension}`;
      const avatarPath = path.join(
        process.cwd(),
        "public",
        "avatars",
        fileName,
      );

      const image = await Jimp.read(tmpPath);
      await image.resize({ w: 250, h: 250 });
      await image.write(avatarPath);
      await fs.unlink(tmpPath);

      const avatarURL = `/avatars/${fileName}`;
      await User.findByIdAndUpdate(req.user._id, { avatarURL }, { new: true });

      res.status(200).json({ avatarURL });
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
