import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Users, Heart } from 'lucide-react';
import CustomButton from '../components/ui/CustomButton';
import FeatureCard from '../components/ui/FeatureCard';
import TestimonialCard from '../components/ui/TestimonialCard';

const HomePage = () => {
    const testimonials = [
        { quote: "hola", name: "opinion 1", location: "Santa María", avatar: "https://placehold.co/100x100/E2E8F0/4A5568?text=ML" },
        { quote: "hola1", name: "opinion 2", location: "Santa María", avatar: "https://placehold.co/100x100/E2E8F0/4A5568?text=JP" },
        { quote: "hola2", name: "opinion 3", location: "San José", avatar: "https://placehold.co/100x100/E2E8F0/4A5568?text=AV" }
    ];
    return (
        <div className="-mt-20">
            <section className="relative flex items-center justify-center min-h-screen text-white">
                <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{backgroundImage: "url('https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?q=80&w=2688&auto=format&fit=crop')"}}></div>
                <div className="absolute inset-0 bg-black/60"></div>
                <div className="relative z-10 px-4 text-center">
                    <motion.h1 initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: "easeOut" }} className="mb-4 text-4xl font-extrabold tracking-tight md:text-6xl lg:text-7xl">Tu Salud, a un Clic de Distancia</motion.h1>
                    <motion.p initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }} className="max-w-2xl mx-auto mb-8 text-lg text-gray-200 md:text-xl">La forma más fácil y rápida de gestionar tus turnos médicos en Santa María.</motion.p>
                    <div className="inline-block">
                        <Link to="/login"><CustomButton>Solicitar Turno Ahora</CustomButton></Link>
                    </div>
                </div>
            </section>
            <section id="features" className="py-20 bg-gray-50 sm:py-32"><div className="container px-4 mx-auto"><div className="mb-16 text-center"><h2 className="text-3xl font-bold text-gray-800 md:text-4xl">Todo en un solo lugar</h2></div><div className="grid grid-cols-1 gap-8 md:grid-cols-3"><FeatureCard icon={<Calendar size={32} />} title="Agenda Inteligente" description="Encuentra y reserva turnos en tiempo real." /><FeatureCard icon={<Users size={32} />} title="Directorio de Profesionales" description="Explora los perfiles de los médicos." /><FeatureCard icon={<Heart size={32} />} title="Gestión Centralizada" description="Accede a tu historial de turnos." /></div></div></section>
            <section id="testimonials" className="py-20 bg-teal-50/50 sm:py-32"><div className="container px-4 mx-auto"><div className="mb-16 text-center"><h2 className="text-3xl font-bold text-gray-800 md:text-4xl">La comunidad nos respalda</h2></div><div className="grid grid-cols-1 gap-8 lg:grid-cols-3">{testimonials.map((t, i) => (<TestimonialCard key={i} {...t} />))}</div></div></section>
        </div>
    );
};
export default HomePage;