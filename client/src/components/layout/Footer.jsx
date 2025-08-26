import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => (
  <footer id="footer" className="bg-gray-800 text-white">
    <div className="container px-4 py-12 mx-auto">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-4">
          <h3 className="text-xl font-bold">TurnosSM</h3>
          <p className="text-gray-400">Simplificando el acceso a la salud en Santa María, Catamarca.</p>
        </div>
        <div>
          <h3 className="mb-4 text-lg font-semibold">Contacto</h3>
          <ul className="space-y-2 text-gray-400">
            <li className="flex items-center space-x-2"><MapPin size={18} /><span>Santa María, Catamarca</span></li>
            <li className="flex items-center space-x-2"><Phone size={18} /><span>(3838) 42-XXXX</span></li>
            <li className="flex items-center space-x-2"><Mail size={18} /><span>contacto@turnossm.com.ar</span></li>
          </ul>
        </div>
        <div className="md:col-span-2 lg:col-span-1">
          <h3 className="mb-4 text-lg font-semibold">Enlaces Rápidos</h3>
          <ul className="space-y-2 text-gray-400">
            <li><Link to="/" className="hover:text-teal-400">Inicio</Link></li>
            <li><a href="/#features" className="hover:text-teal-400">Especialistas</a></li>
            <li><Link to="/login" className="hover:text-teal-400">Iniciar Sesión</Link></li>
            <li><Link to="/registro" className="hover:text-teal-400">Registrarse</Link></li>
          </ul>
        </div>
      </div>
      <div className="pt-8 mt-8 text-center text-gray-500 border-t border-gray-700">
        <p>&copy; {new Date().getFullYear()} TurnosSM. Un proyecto para nuestra comunidad.</p>
      </div>
    </div>
  </footer>
);
export default Footer;