// File: server/src/controllers/dependentController.js
const { Dependent } = require('../models');

// Obtener todos los dependientes del usuario logueado
exports.getDependents = async (req, res) => {
    try {
        const dependents = await Dependent.findAll({ where: { userId: req.user.id } });
        res.status(200).json(dependents);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener los familiares.', error });
    }
};

// Crear un nuevo dependiente
exports.createDependent = async (req, res) => {
    try {
        const { fullName, dni, birthDate, relationship } = req.body;
        const newDependent = await Dependent.create({
            fullName,
            dni,
            birthDate,
            relationship,
            userId: req.user.id // Se asocia al usuario logueado
        });
        res.status(201).json(newDependent);
    } catch (error) {
        res.status(500).json({ message: 'Error al añadir el familiar.', error });
    }
};

// Actualizar un dependiente
exports.updateDependent = async (req, res) => {
    try {
        const { id } = req.params;
        const { fullName, dni, birthDate, relationship } = req.body;
        const [updated] = await Dependent.update(
            { fullName, dni, birthDate, relationship },
            { where: { id, userId: req.user.id } } // Asegurarse de que solo el dueño pueda editar
        );
        if (updated) {
            const updatedDependent = await Dependent.findByPk(id);
            return res.status(200).json(updatedDependent);
        }
        throw new Error('Familiar no encontrado o no tienes permiso para editarlo.');
    } catch (error) {
        res.status(500).json({ message: 'Error al actualizar el familiar.', error });
    }
};

// Eliminar un dependiente
exports.deleteDependent = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Dependent.destroy({
            where: { id, userId: req.user.id } // Asegurarse de que solo el dueño pueda eliminar
        });
        if (deleted) {
            return res.status(204).send();
        }
        throw new Error('Familiar no encontrado o no tienes permiso para eliminarlo.');
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar el familiar.', error });
    }
};
