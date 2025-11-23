module.exports = function(allowedRoles=[]) {
  return (req,res,next) => {
    const role = req.user && req.user.role;
    console.log('role', req.user)
    if (!role) return res.status(403).json({ message: 'forbidden' });
    if (allowedRoles.includes(role)) return next();
    return res.status(403).json({ message: 'forbidden' });
  };
};
