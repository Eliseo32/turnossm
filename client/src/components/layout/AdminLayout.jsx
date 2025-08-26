import React from 'react';
import { LayoutDashboard, User, Stethoscope, Calendar, Hospital, Users, Shield } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext'; // Importar useAuth

const AdminSidebar = () => {
    const location = useLocation();
    const { user } = useAuth(); // Obtener el usuario del contexto

    // Menú base para todos los admins
    const baseMenu = [
        { icon: LayoutDashboard, label: 'Resumen', path: '/admin/panel' },
        { icon: Users, label: 'Pacientes', path: '/admin/patients' },
        { icon: User, label: 'Médicos', path: '/admin/doctors' },
        { icon: Calendar, label: 'Turnos', path: '/admin/appointments' },
    ];

    // Menú solo para Super Admin
    const superAdminMenu = [
        { icon: Shield, label: 'Gestionar Usuarios', path: '/admin/users' },
        { icon: Stethoscope, label: 'Especialidades', path: '/admin/specialties' },
        { icon: Hospital, label: 'Centros de Salud', path: '/admin/health-centers' },
    ];

    const menuItems = user?.role === 'super_admin' ? [...baseMenu, ...superAdminMenu] : baseMenu;

    return (
        <aside className="w-full md:w-64 bg-white rounded-2xl shadow-lg p-4 flex-shrink-0">
            <nav className="space-y-2">
                {menuItems.map(item => {
                    const isActive = location.pathname.startsWith(item.path);
                    return (
                        <Link key={item.label} to={item.path} className={`flex items-center px-4 py-3 rounded-lg transition-colors cursor-pointer ${
                            isActive 
                            ? 'bg-teal-500 text-white shadow-md' 
                            : 'text-gray-600 hover:bg-teal-50 hover:text-teal-600'
                        }`}>
                            <item.icon className="w-5 h-5 mr-3" />
                            <span className="font-medium">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
};

const AdminLayout = ({ children }) => (
    <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
            <AdminSidebar />
            <main className="flex-1">{children}</main>
        </div>
    </div>
);

export default AdminLayout;
