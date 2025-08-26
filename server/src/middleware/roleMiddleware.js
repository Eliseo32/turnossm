// File: server/src/middleware/roleMiddleware.js

// Este middleware toma un array de roles permitidos
const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    // Asume que authMiddleware ya se ejecutó y tenemos req.user
    if (!req.user || !req.user.role) {
      return res.status(403).json({ message: 'Acceso denegado. Rol no especificado.' });
    }

    const { role } = req.user;

    if (allowedRoles.includes(role)) {
      // El rol del usuario está en la lista de roles permitidos, continuar.
      next();
    } else {
      // El rol del usuario no tiene permiso para acceder a esta ruta.
      res.status(403).json({ message: 'Acceso denegado. No tienes los permisos necesarios.' });
    }
  };
};

module.exports = roleMiddleware;
