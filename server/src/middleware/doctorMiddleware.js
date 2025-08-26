// File: server/src/middleware/doctorMiddleware.js
module.exports = (req, res, next) => {
    // Este middleware asume que authMiddleware ya se ejecutó
    if (req.user && req.user.role === 'doctor') {
      next();
    } else {
      res.status(403).json({ message: 'Acceso denegado. Se requiere rol de médico.' });
    }
  };
