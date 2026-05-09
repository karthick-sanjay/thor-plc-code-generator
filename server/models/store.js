// In-memory store — replace with MongoDB/PostgreSQL for production
const { v4: uuidv4 } = require('uuid');

const users = [];
const history = [];

module.exports = {
  users,
  history,
  uuidv4
};
