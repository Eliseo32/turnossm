import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, LogOut, Menu, X, ShieldCheck, User, Stethoscope } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import CustomButton from '../ui/CustomButton';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMenu = () => setIsOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!isAuthenticated) return "/";
    if (user?.role?.includes('admin')) return "/admin/panel";
    if (user?.role === 'doctor') return "/doctor/agenda";
    return "/panel";
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled || isAuthenticated ? 'bg-white/90 shadow-md backdrop-blur-sm' : 'bg-transparent'}`}>
      <div className="container px-4 mx-auto">
        <div className="flex items-center justify-between h-20">
          <Link to={getDashboardLink()} className="flex items-center space-x-2">
            <motion.div whileHover={{ scale: 1.05 }}><Heart className="w-8 h-8 text-teal-600" /></motion.div>
            <span className={`text-2xl font-bold ${isScrolled || isAuthenticated ? 'text-gray-800' : 'text-white'}`}>TurnosSM</span>
          </Link>
          
          {/* Menú para Escritorio */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <NotificationBell />
                <Link to={getDashboardLink()} className="font-medium text-gray-600 hover:text-teal-600 flex items-center">
                    {user.role.includes('admin') && <ShieldCheck className="mr-2" size={20}/>}
                    {user.role === 'doctor' && <Stethoscope className="mr-2" size={20}/>}
                    {user.role === 'patient' && <User className="mr-2" size={20}/>}
                    Mi Panel
                </Link>
                <button onClick={handleLogout} className="flex items-center font-medium text-gray-600 hover:text-teal-600"><LogOut size={18} className="mr-1" />Cerrar Sesión</button>
              </>
            ) : (
              <>
                <a href="/#features" className={`font-medium transition-colors duration-300 ${isScrolled ? 'text-gray-600 hover:text-teal-600' : 'text-gray-200 hover:text-white'}`}>Especialistas</a>
                <Link to="/doctor/login" className={`font-medium transition-colors duration-300 ${isScrolled ? 'text-gray-600 hover:text-teal-600' : 'text-gray-200 hover:text-white'}`}>Portal Médico</Link>
                <Link to="/login"><CustomButton className="text-sm">Iniciar Sesión</CustomButton></Link>
              </>
            )}
          </div>

          {/* Botón para Menú Móvil */}
          <div className="md:hidden flex items-center gap-2">
            {isAuthenticated && <NotificationBell />}
            <button onClick={() => setIsOpen(!isOpen)} className={`transition-colors duration-300 ${isScrolled || isAuthenticated ? 'text-gray-800' : 'text-white'}`}>{isOpen ? <X size={28} /> : <Menu size={28} />}</button>
          </div>
        </div>
      </div>

      {/* Panel del Menú Móvil */}
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="absolute top-full left-0 w-full bg-white shadow-lg md:hidden">
            <div className="flex flex-col px-4 py-4 space-y-4">
              {isAuthenticated ? (
                 <>
                    <Link to={getDashboardLink()} className="block text-gray-700 hover:text-teal-600" onClick={closeMenu}>Mi Panel</Link>
                    <button onClick={handleLogout} className="text-left block text-gray-700 hover:text-teal-600">Cerrar Sesión</button>
                </>
              ) : (
                <>
                  <a href="/#features" className="block text-gray-700 hover:text-teal-600" onClick={closeMenu}>Especialistas</a>
                  <Link to="/doctor/login" className="block text-gray-700 hover:text-teal-600" onClick={closeMenu}>Portal Médico</Link>
                  <Link to="/login" onClick={closeMenu}><CustomButton className="w-full text-sm">Iniciar Sesión</CustomButton></Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
