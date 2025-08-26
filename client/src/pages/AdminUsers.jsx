import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../api/apiClient';
import AdminLayout from '../components/layout/AdminLayout';
import CustomButton from '../components/ui/CustomButton';
import UserModal from '../components/admin/UserModal'; // Nuevo Modal
import { PlusCircle, LoaderCircle, Shield, Building, User as UserIcon } from 'lucide-react';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/admin/users');
            setUsers(response.data);
        } catch (error) {
            console.error("Error al obtener usuarios:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleOpenModal = (user = null) => {
        setSelectedUser(user);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedUser(null);
    };

    const handleSave = () => {
        handleCloseModal();
        fetchUsers();
    };

    const getRoleBadge = (role) => {
        const roles = {
            super_admin: { text: 'Super Admin', color: 'bg-red-100 text-red-800', icon: <Shield size={14} /> },
            center_admin: { text: 'Admin de Centro', color: 'bg-blue-100 text-blue-800', icon: <Building size={14} /> },
            patient: { text: 'Paciente', color: 'bg-green-100 text-green-800', icon: <UserIcon size={14} /> }
        };
        const roleInfo = roles[role] || { text: 'Desconocido', color: 'bg-gray-100 text-gray-800' };
        return (
            <span className={`px-3 py-1 text-xs font-semibold rounded-full flex items-center gap-1.5 w-fit ${roleInfo.color}`}>
                {roleInfo.icon} {roleInfo.text}
            </span>
        );
    };

    if (loading) {
        return <AdminLayout><div className="flex justify-center items-center h-64"><LoaderCircle className="animate-spin text-teal-500" size={48} /></div></AdminLayout>;
    }

    return (
        <AdminLayout>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Gestión de Usuarios</h1>
                <CustomButton onClick={() => handleOpenModal()}>
                    <PlusCircle size={20} className="mr-2" />
                    Crear Usuario
                </CustomButton>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b-2 border-gray-100">
                            <th className="p-4">Nombre Completo</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">Rol</th>
                            <th className="p-4">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50">
                                <td className="p-4 font-medium text-gray-700">{user.fullName}</td>
                                <td className="p-4 text-gray-600">{user.email}</td>
                                <td className="p-4">{getRoleBadge(user.role)}</td>
                                <td className="p-4">
                                    <button onClick={() => handleOpenModal(user)} className="font-medium text-teal-600 hover:underline">
                                        Editar
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <UserModal user={selectedUser} onClose={handleCloseModal} onSave={handleSave} />
                )}
            </AnimatePresence>
        </AdminLayout>
    );
};

export default AdminUsers;
