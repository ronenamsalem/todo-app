const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');

const signToken = (payload) => jwt.sign(payload, jwtSecret, { expiresIn: '30d' });
const verifyToken = (token) => jwt.verify(token, jwtSecret);

module.exports = { signToken, verifyToken };
