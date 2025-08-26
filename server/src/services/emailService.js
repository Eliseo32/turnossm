const nodemailer = require('nodemailer');
let transporter;

const setupEmailService =  async  () => {
    // Forzamos la creación de una nueva cuenta de prueba cada vez para ver las credenciales.
    try {
        let testAccount = await nodemailer.createTestAccount();
        console.log("====================================================");
        console.log("NUEVAS CREDENCIALES DE ETHEREAL GENERADAS (PARA PRUEBAS):");
        console.log("Usuario:", testAccount.user);
        console.log("Contraseña:", testAccount.pass);
        console.log("====================================================");

        transporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });
    } catch (error) {
        console.error("No se pudo crear la cuenta de prueba de Ethereal:", error);
    }
};

const sendWelcomeEmail =  async  (userEmail, userName) => {
    if (!transporter) await setupEmailService();
    try {
        let info = await transporter.sendMail({
            from: '"TurnosSM" <no-reply@turnossm.com>',
            to: userEmail,
            subject: "¡Bienvenido a TurnosSM!",
            html: `<h1>¡Hola, ${userName}!</h1><p>Te damos la bienvenida a TurnosSM. Ya puedes gestionar tus turnos médicos de forma fácil y rápida.</p>`,
        });
        console.log("Email de bienvenida enviado. Puedes verlo aquí: %s", nodemailer.getTestMessageUrl(info));
    } catch (error) {
        console.error("Error al enviar email de bienvenida:", error);
    }
};

const sendAppointmentConfirmationEmail =  async  (userEmail, appointmentDetails) => {
    if (!transporter) await setupEmailService();
    const { doctor, specialty, date, time } = appointmentDetails;
    try {
        let info = await transporter.sendMail({
            from: '"TurnosSM" <no-reply@turnossm.com>',
            to: userEmail,
            subject: "Confirmación de tu Turno Médico",
            html: `<h1>¡Tu turno ha sido confirmado!</h1><p>Detalles:</p><ul><li>Especialidad: ${specialty}</li><li>Profesional: ${doctor}</li><li>Fecha: ${date}</li><li>Hora: ${time}</li></ul><p>Recibirás un recordatorio 24 horas antes de tu cita.</p>`,
        });
        console.log("Email de confirmación enviado. Puedes verlo aquí: %s", nodemailer.getTestMessageUrl(info));
    } catch(error) {
        console.error("Error al enviar email de confirmación:", error);
    }
};

const sendActivationEmail = async (userEmail, { name, dni, activationCode }) => {
    if (!transporter) await setupEmailService();
    const activationUrl = `http://localhost:5173/activar-cuenta?code=${activationCode}&dni=${dni}`;
    try {
        let info = await transporter.sendMail({
            from: '"TurnosSM" <no-reply@turnossm.com>',
            to: userEmail,
            subject: "Activa tu cuenta en TurnosSM",
            html: `<h1>¡Hola, ${name}!</h1>
                   <p>Un administrador te ha registrado en nuestro sistema de turnos.</p>
                   <p>Para completar tu registro y establecer tu contraseña, por favor sigue el siguiente enlace:</p>
                   <p><a href="${activationUrl}" style="background-color: #0d9488; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Activar mi Cuenta</a></p>
                   <p>Si no puedes hacer clic en el botón, copia y pega la siguiente URL en tu navegador:</p>
                   <p>${activationUrl}</p>
                   <p>Si no has solicitado este registro, por favor ignora este correo.</p>`,
        });
        console.log("Email de activación enviado. Puedes verlo aquí: %s", nodemailer.getTestMessageUrl(info));
    } catch (error) {
        console.error("Error al enviar email de activación:", error);
    }
};

const sendPasswordResetEmail = async (userEmail, token, userType) => {
    if (!transporter) {
        console.log("El transporter de email no está configurado. Intentando configurar...");
        await setupEmailService();
    }
    
    // Si después de intentar configurar, sigue sin existir, es un error crítico.
    if (!transporter) {
        console.error("FALLO CRÍTICO: No se pudo configurar el transporter de email.");
        return; // Salir de la función para no causar un error mayor.
    }
    
    const resetUrl = `http://localhost:5173/reset-password/${token}?userType=${userType}`;

    // CORRECCIÓN: Añadido un bloque try...catch para aislar errores de Nodemailer.
    try {
        console.log(`Enviando email de reseteo a: ${userEmail}`);
        let info = await transporter.sendMail({
            from: '"TurnosSM" <no-reply@turnossm.com>',
            to: userEmail,
            subject: "Recuperación de Contraseña - TurnosSM",
            html: `<h1>¿Olvidaste tu contraseña?</h1>
                   <p>Hemos recibido una solicitud para restablecer tu contraseña. Haz clic en el siguiente enlace para continuar:</p>
                   <p><a href="${resetUrl}" style="background-color: #0d9488; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Restablecer Contraseña</a></p>
                   <p>Este enlace es válido por 1 hora.</p>
                   <p>Si no solicitaste esto, por favor ignora este correo y tu contraseña permanecerá sin cambios.</p>`,
        });
        console.log("Email de reseteo de contraseña enviado con éxito. Puedes verlo aquí: %s", nodemailer.getTestMessageUrl(info));
    } catch (error) {
        console.error("Error específico al enviar email de reseteo con Nodemailer:", error);
    }
};

// --- NUEVA FUNCIÓN: Notificar que el turno está pendiente ---
const sendAppointmentPendingEmail = async (userEmail, appointmentDetails) => {
    if (!transporter) await setupEmailService();
    const { doctor, specialty, date, time } = appointmentDetails;
    try {
        let info = await transporter.sendMail({
            from: '"TurnosSM" <no-reply@turnossm.com>',
            to: userEmail,
            subject: "Solicitud de Turno Recibida - TurnosSM",
            html: `<h1>Hemos recibido tu solicitud de turno</h1>
                   <p>Tu solicitud está siendo revisada por un administrador. Recibirás una notificación cuando sea confirmada.</p>
                   <p><b>Detalles de la solicitud:</b></p>
                   <ul>
                    <li>Especialidad: ${specialty}</li>
                    <li>Profesional: ${doctor}</li>
                    <li>Fecha: ${date}</li>
                    <li>Hora: ${time}</li>
                   </ul>`,
        });
        console.log("Email de turno pendiente enviado. Puedes verlo aquí: %s", nodemailer.getTestMessageUrl(info));
    } catch (error) {
        console.error("Error al enviar email de turno pendiente:", error);
    }
};

// --- NUEVA FUNCIÓN: Notificar que el turno fue confirmado por un admin ---
const sendAppointmentConfirmedByAdminEmail = async (userEmail, appointmentDetails) => {
    if (!transporter) await setupEmailService();
    const { doctor, specialty, date, time } = appointmentDetails;
    try {
        let info = await transporter.sendMail({
            from: '"TurnosSM" <no-reply@turnossm.com>',
            to: userEmail,
            subject: "¡Tu Turno ha sido Confirmado! - TurnosSM",
            html: `<h1>¡Buenas noticias! Tu turno ha sido confirmado.</h1>
                   <p>Un administrador ha aprobado tu solicitud.</p>
                   <p><b>Detalles del turno confirmado:</b></p>
                   <ul>
                    <li>Especialidad: ${specialty}</li>
                    <li>Profesional: ${doctor}</li>
                    <li>Fecha: ${date}</li>
                    <li>Hora: ${time}</li>
                   </ul>
                   <p>Recibirás un recordatorio 24 horas antes de tu cita.</p>`,
        });
        console.log("Email de confirmación por admin enviado. Puedes verlo aquí: %s", nodemailer.getTestMessageUrl(info));
    } catch (error) {
        console.error("Error al enviar email de confirmación por admin:", error);
    }
};

module.exports = {
    sendWelcomeEmail,
    sendAppointmentConfirmationEmail,
    sendActivationEmail,
    sendPasswordResetEmail,
    setupEmailService,
    sendAppointmentPendingEmail,
    sendAppointmentConfirmedByAdminEmail,
};
