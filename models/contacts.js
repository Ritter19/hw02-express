const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const contactsPath = path.join(__dirname, 'contacts.json');

const listContacts = async () => {
  const data = await fs.readFile(contactsPath);
  return JSON.parse(data);
};

const getById = async (id) => {
  const contacts = await listContacts();
  return contacts.find(c => c.id === id);
};

const addContact = async (body) => {
  const contacts = await listContacts();

  const newContact = {
    id: crypto.randomUUID(),
    ...body,
  };

  contacts.push(newContact);

  await fs.writeFile(contactsPath, JSON.stringify(contacts, null, 2));

  return newContact;
};

const removeContact = async (id) => {
  const contacts = await listContacts();

  const index = contacts.findIndex(c => c.id === id);

  if (index === -1) return null;

  const [removed] = contacts.splice(index, 1);

  await fs.writeFile(contactsPath, JSON.stringify(contacts, null, 2));

  return removed;
};

const updateContact = async (id, body) => {
  const contacts = await listContacts();

  const index = contacts.findIndex(c => c.id === id);

  if (index === -1) return null;

  contacts[index] = {
    ...contacts[index],
    ...body,
  };

  await fs.writeFile(contactsPath, JSON.stringify(contacts, null, 2));

  return contacts[index];
};

module.exports = {
  listContacts,
  getById,
  addContact,
  removeContact,
  updateContact,
};