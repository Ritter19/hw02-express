const express = require("express");
const router = express.Router();
const { Contact, addContactSchema, updateFavoriteSchema } = require("../../models/contact");
const auth = require("../../middlewares/auth");

router.use(auth);

router.get("/", async (req, res, next) => {
  try {
    const { page = 1, limit = 20, favorite } = req.query;
    const skip = (page - 1) * limit;

    const query = { owner: req.user._id };
    if (favorite !== undefined) {
      query.favorite = favorite === "true";
    }

    const contacts = await Contact.find(query, "-createdAt -updatedAt", {
      skip: Number(skip),
      limit: Number(limit),
    });
    res.json(contacts);
  } catch (error) {
    next(error);
  }
});

router.get("/:contactId", async (req, res, next) => {
  try {
    const { contactId } = req.params;
    const contact = await Contact.findOne({ _id: contactId, owner: req.user._id });
    if (!contact) {
      return res.status(404).json({ message: "Not found" });
    }
    res.json(contact);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { error } = addContactSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.message });
    }
    const newContact = { ...req.body, owner: req.user._id };
    const contact = await Contact.create(newContact);
    res.status(201).json(contact);
  } catch (error) {
    next(error);
  }
});

router.delete("/:contactId", async (req, res, next) => {
  try {
    const { contactId } = req.params;
    const contact = await Contact.findOneAndDelete({ _id: contactId, owner: req.user._id });
    if (!contact) {
      return res.status(404).json({ message: "Not found" });
    }
    res.json({ message: "contact deleted" });
  } catch (error) {
    next(error);
  }
});

router.put("/:contactId", async (req, res, next) => {
  try {
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: "missing fields" });
    }
    const { error } = addContactSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.message });
    }
    const { contactId } = req.params;
    const contact = await Contact.findOneAndUpdate(
      { _id: contactId, owner: req.user._id },
      req.body,
      { new: true }
    );
    if (!contact) {
      return res.status(404).json({ message: "Not found" });
    }
    res.json(contact);
  } catch (error) {
    next(error);
  }
});

router.patch("/:contactId/favorite", async (req, res, next) => {
  try {
    const { error } = updateFavoriteSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: "missing field favorite" });
    }
    const { contactId } = req.params;
    const contact = await Contact.findOneAndUpdate(
      { _id: contactId, owner: req.user._id },
      { favorite: req.body.favorite },
      { new: true }
    );
    if (!contact) {
      return res.status(404).json({ message: "Not found" });
    }
    res.json(contact);
  } catch (error) {
    next(error);
  }
});

module.exports = router;