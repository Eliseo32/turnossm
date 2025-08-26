// File: server/src/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  if (req.method === 'OPTIONS') {
    return next();
  }
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: 'No se proveyó token de autenticación.' });
    }
    
    const token = authHeader.split(' ')[1]; // Authorization: 'Bearer TOKEN'
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    
    // Adjuntar toda la información decodificada del usuario a la petición
    req.user = { 
        id: decodedToken.id, 
        role: decodedToken.role,
        fullName: decodedToken.fullName,
        healthCenterId: decodedToken.healthCenterId // Se añade el healthCenterId (será undefined si no existe)
    };

    next();
  } catch (error) {
    res.status(401).json({ message: 'Token no es válido o ha expirado.' });
  }
};
