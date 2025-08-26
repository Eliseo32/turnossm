import React from 'react';
import { LayoutDashboard, Calendar, User, Settings, PlusCircle, Users, FileUp } from 'lucide-react'; // Importar FileUp
import { Link, useLocation } from 'react-router-dom';

const PatientSidebar = () => {
    const location = useLocation();
    const menuItems = [
        { icon: LayoutDashboard, label: 'Resumen', path: '/panel' },
        { icon: PlusCircle, label: 'Nuevo Turno', path: '/panel/nuevo-turno' },
        { icon: Calendar, label: 'Mis Turnos', path: '/panel/turnos' },
        { icon: Users, label: 'Mi Grupo Familiar', path: '/panel/familia' },
        { icon: FileUp, label: 'Mis Documentos', path: '/panel/documentos' },
        { icon: User, label: 'Mi Perfil', path: '/panel/perfil' },
    ];
    return (
        <aside className="w-full md:w-64 bg-white rounded-2xl shadow-lg p-4 flex-shrink-0">
            <nav className="space-y-2">
                {menuItems.map(item => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link key={item.label} to={item.path} className={`flex items-center px-4 py-3 rounded-lg transition-colors cursor-pointer ${isActive ? 'bg-teal-500 text-white shadow-md' : 'text-gray-600 hover:bg-teal-50 hover:text-teal-600'}`}>
                            <item.icon className="w-5 h-5 mr-3" />
                            <span className="font-medium">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
};

const DashboardLayout = ({ children }) => (
    <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
            <PatientSidebar />
            <main className="flex-1">{children}</main>
        </div>
    </div>
);

export default DashboardLayout;
