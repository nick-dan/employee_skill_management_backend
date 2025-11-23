const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

module.exports = function(req, res, next) {
  const auth = req.headers.authorization;
  console.log('headers', auth)
  if (!auth) return res.status(401).json({ message: 'authorization required' });
  const token = auth.split(' ')[1];
  console.log('token', auth)
  try {
    const data = jwt.verify(token, JWT_SECRET);
    req.user = data;
    next();
  } catch (err) {
    console.log('err in auth', err )
    res.status(401).json({ message: 'invalid token' });
  }
}
