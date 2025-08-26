const { User, Doctor } = require('../models');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendWelcomeEmail, sendPasswordResetEmail, sendActivationEmail } = require('../services/emailService');
const { Op } = require('sequelize');

exports.register =  async  (req, res) => {
  try {
    const { fullName, dni, email, password, obraSocialNumber } = req.body;
    
    const existingUser = await User.findOne({ where: { [Op.or]: [{ email }, { dni }] } });
    if (existingUser) {
      return res.status(409).json({ message: 'El DNI o el correo electrónico ya están en uso.' });
    }

    // La lógica para el primer usuario sigue siendo crucial
    const userCount = await User.count();
    const role = userCount === 0 ? 'super_admin' : 'patient';

    const newUser = await User.create({ 
        fullName, 
        dni, 
        email, 
        password, 
        obraSocialNumber, // Nuevo campo
        role, 
        status: 'active' // El usuario se crea activo
    });
    
    await sendWelcomeEmail(newUser.email, newUser.fullName);

    const token = jwt.sign({ id: newUser.id, role: newUser.role, fullName: newUser.fullName }, process.env.JWT_SECRET, { expiresIn: '1h' });
    
    res.status(201).json({
      message: 'Usuario registrado con éxito.',
      token,
      user: { id: newUser.id, fullName: newUser.fullName, email: newUser.email, role: newUser.role },
    });
  } catch (error) {
    console.error('Error en el registro:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

exports.login = async (req, res) => {
  console.log("-----------------------------------------");
  console.log("Iniciando proceso de login de usuario...");
  try {
    const { email, password } = req.body;
    console.log(`Paso 1: Recibido intento de login para el email: ${email}`);

    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      console.log("Paso 2: Usuario no encontrado en la base de datos.");
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }
    console.log("Paso 2: Usuario encontrado:", user.toJSON());

    if (user.status === 'pending') {
        console.log("Paso 3: La cuenta del usuario está pendiente de activación.");
        return res.status(403).json({ message: 'Tu cuenta aún no ha sido activada.' });
    }

    console.log("Paso 3: Comparando contraseñas...");
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      console.log("Paso 4: La contraseña no coincide.");
      return res.status(401).json({ message: 'Contraseña incorrecta.' });
    }
    console.log("Paso 4: La contraseña coincide.");

    const payload = {
        id: user.id,
        role: user.role,
        fullName: user.fullName,
    };
    if (user.role === 'center_admin') {
        payload.healthCenterId = user.healthCenterId;
    }

    console.log("Paso 5: Creando token JWT con el payload:", payload);
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
    
    console.log("Paso 6: Login exitoso. Enviando respuesta al cliente.");
    console.log("-----------------------------------------");
    res.status(200).json({
      message: 'Inicio de sesión exitoso.',
      token,
      user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error('Error detallado en el proceso de login:', error);
    console.log("-----------------------------------------");
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

exports.activateAccount = async (req, res) => {
    try {
        const { dni, activationCode, password } = req.body;
        const user = await User.findOne({ where: { dni, activationCode, status: 'pending' } });
        if (!user) {
            return res.status(400).json({ message: 'Datos de activación incorrectos.' });
        }
        user.password = password;
        user.status = 'active';
        user.activationCode = null;
        await user.save();
        await sendWelcomeEmail(user.email, user.fullName);
        const token = jwt.sign({ id: user.id, role: user.role, fullName: user.fullName }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.status(200).json({
            message: '¡Cuenta activada con éxito!',
            token,
            user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role },
        });
    } catch (error) {
        console.error('Error al activar la cuenta:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
};

exports.doctorLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        const doctor = await Doctor.findOne({ where: { email } });
        if (!doctor) {
            return res.status(404).json({ message: 'Médico no encontrado.' });
        }
        const isMatch = await doctor.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Contraseña incorrecta.' });
        }
        const token = jwt.sign(
            { id: doctor.id, role: 'doctor', fullName: doctor.fullName },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
        res.status(200).json({
            message: 'Inicio de sesión de médico exitoso.',
            token,
            user: { id: doctor.id, fullName: doctor.fullName, email: doctor.email, role: 'doctor' },
        });
    } catch (error) {
        console.error('Error en el inicio de sesión del médico:', error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
};

exports.forgotPassword = async (req, res) => {
    console.log("Iniciando proceso de 'forgotPassword'...");
    try {
        const { email, userType } = req.body;
        console.log(`Buscando cuenta tipo '${userType}' con email: ${email}`);
        
        let account;
        if (userType === 'doctor') {
            account = await Doctor.findOne({ where: { email } });
        } else {
            account = await User.findOne({ where: { email } });
        }

        if (!account) {
            console.log("Cuenta no encontrada. Enviando respuesta genérica.");
            return res.status(200).json({ message: 'Si tu correo está registrado, recibirás un enlace para recuperar tu contraseña.' });
        }
        
        console.log("Cuenta encontrada:", account.toJSON());

        const resetToken = crypto.randomBytes(20).toString('hex');
        account.resetPasswordToken = resetToken;
        account.resetPasswordExpires = Date.now() + 3600000; // 1 hora de validez

        console.log("Guardando token de reseteo en la base de datos...");
        await account.save();
        console.log("Token guardado con éxito.");

        console.log("Intentando enviar email de reseteo...");
        await sendPasswordResetEmail(account.email, resetToken, userType);
        console.log("Llamada a sendPasswordResetEmail completada.");

        res.status(200).json({ message: 'Si tu correo está registrado, recibirás un enlace para recuperar tu contraseña.' });

    } catch (error) {
        console.error("Error detallado en forgotPassword:", error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password, userType } = req.body;
        let account;

        const whereClause = {
            resetPasswordToken: token,
            resetPasswordExpires: { [Op.gt]: Date.now() }
        };
        
        if (userType === 'doctor') {
            account = await Doctor.findOne({ where: whereClause });
        } else {
            account = await User.findOne({ where: whereClause });
        }

        if (!account) {
            return res.status(400).json({ message: 'El token para restablecer la contraseña no es válido o ha expirado.' });
        }

        account.password = password;
        account.resetPasswordToken = null;
        account.resetPasswordExpires = null;

        await account.save();

        res.status(200).json({ message: 'Tu contraseña ha sido actualizada con éxito.' });

    } catch (error) {
        console.error("Error en resetPassword:", error);
        res.status(500).json({ message: 'Error interno del servidor.' });
    }
};
