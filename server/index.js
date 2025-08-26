// File: server/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path'); // Módulo necesario para manejar rutas de archivos
const { sequelize, syncDatabase } = require('./src/models');
const { setupEmailService } = require('./src/services/emailService');

// Importar rutas
const authRoutes = require('./src/routes/authRoutes');
const appointmentRoutes = require('./src/routes/appointmentRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const userRoutes = require('./src/routes/userRoutes');
const doctorRoutes = require('./src/routes/doctorRoutes');
const dependentRoutes = require('./src/routes/dependentRoutes');
const notificationRoutes = require('./src/routes/notificationRoutes');
const documentRoutes = require('./src/routes/documentRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// --- NUEVO: Servir la carpeta de archivos subidos ---
// Esto hace que los archivos en 'public/uploads' sean accesibles desde la web
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// --- NUEVO: Servir los archivos estáticos del frontend ---
// Esto le dice a Express que sirva los archivos de la carpeta 'dist' del cliente.
app.use(express.static(path.join(__dirname, '../client/dist')));


// Rutas de la API (deben ir antes de la ruta "catch-all")
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/profile', userRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/dependents', dependentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/documents', documentRoutes);

// --- NUEVO: Ruta "catch-all" para manejar el enrutamiento de React ---
// Esto asegura que si recargas la página en una ruta como /panel, React Router se encargue de ella.
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist', 'index.html'));
});

// Función para iniciar el servidor
const startServer =  async  () => {
  try {
    await sequelize.authenticate();
    console.log('Conexión a la base de datos establecida correctamente.');
    await syncDatabase();
    await setupEmailService();
    app.listen(PORT, () => {
      console.log(`Servidor unificado corriendo en el puerto ${PORT}`);
    });
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error);
  }
};

startServer();
