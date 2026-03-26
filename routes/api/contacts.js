const express = require('express');
const router = express.Router();
const Joi = require('joi');

const contacts = require('../../models/contacts');

const ctrlWrapper = (ctrl) => {
  return async (req, res, next) => {
    try {
      await ctrl(req, res, next);
    } catch (error) {
      next(error);
    }
  };
};

const addContactSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  phone: Joi.string().required()
});

const updateContactSchema = Joi.object({
  name: Joi.string(),
  email: Joi.string().email(),
  phone: Joi.string()
}).min(1);

router.get('/', ctrlWrapper(async (req, res) => {
  const result = await contacts.listContacts();
  res.json(result);
}));

router.get('/:id', ctrlWrapper(async (req, res) => {
  const { id } = req.params;

  const result = await contacts.getById(id);

  if (!result) {
    return res.status(404).json({ message: 'Not found' });
  }

  res.json(result);
}));

router.post('/', ctrlWrapper(async (req, res) => {
  const { error } = addContactSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      message: 'missing required name field',
    });
  }

  const result = await contacts.addContact(req.body);

  res.status(201).json(result);
}));

router.delete('/:id', ctrlWrapper(async (req, res) => {
  const { id } = req.params;

  const result = await contacts.removeContact(id);

  if (!result) {
    return res.status(404).json({ message: 'Not found' });
  }

  res.json({ message: 'contact deleted' });
}));

router.put('/:id', ctrlWrapper(async (req, res) => {
  const { id } = req.params;

  const { error } = updateContactSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: 'missing fields' });
  }

  const result = await contacts.updateContact(id, req.body);

  if (!result) {
    return res.status(404).json({ message: 'Not found' });
  }

  res.json(result);
}));

module.exports = router;