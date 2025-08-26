import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/layout/DashboardLayout';
import Stepper from '../components/ui/Stepper';
import CustomButton from '../components/ui/CustomButton';
import { User as UserIcon, Users, Stethoscope, Calendar, Clock, Check, ArrowLeft, Send, LoaderCircle, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

// --- PASO 1: SELECCIÓN DE PACIENTE ---
const Step1PatientSelection = ({ selection, setSelection }) => {
    const { user } = useAuth();
    const [dependents, setDependents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiClient.get('/dependents')
            .then(res => setDependents(res.data))
            .catch(err => console.error("Error fetching dependents", err))
            .finally(() => setLoading(false));
    }, []);

    // Creamos una lista que incluye al usuario principal y a sus dependientes
    const patientList = [{ id: null, fullName: user.fullName }, ...dependents];

    if (loading) return <div className="flex justify-center items-center h-48"><LoaderCircle className="animate-spin text-teal-500" size={40}/></div>;

    return (
        <div>
            <h2 className="text-xl font-semibold text-center mb-6">¿Para quién es la cita?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {patientList.map((person) => {
                    const isSelected = selection.patient?.id === person.id;
                    return (
                        <motion.div
                            key={person.id || 'me'}
                            onClick={() => setSelection(s => ({ ...s, patient: person }))}
                            className={`p-4 border-2 rounded-xl text-center cursor-pointer transition-all flex flex-col items-center justify-center h-32 ${isSelected ? 'border-teal-500 bg-teal-50 scale-105 shadow-lg' : 'border-gray-200 hover:border-teal-400 hover:shadow-md'}`}
                            whileHover={{ scale: 1.05 }}
                        >
                            <div className="p-3 bg-gray-100 rounded-full mb-2">
                                {person.id === null ? <UserIcon className="text-gray-600" /> : <Users className="text-gray-600" />}
                            </div>
                            <p className={`font-semibold ${isSelected ? 'text-teal-700' : 'text-gray-700'}`}>{person.fullName}</p>
                            {person.id === null && <span className="text-xs text-gray-500">(Yo)</span>}
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};

// --- PASO 2: SELECCIÓN DE ESPECIALIDAD ---
const Step2Specialty = ({ selection, setSelection }) => {
    const [specialties, setSpecialties] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        apiClient.get('/appointments/specialties')
            .then(res => setSpecialties(res.data))
            .catch(err => console.error("Error al cargar especialidades", err))
            .finally(() => setLoading(false));
    }, []);
    
    if (loading) return <div className="flex justify-center items-center h-48"><LoaderCircle className="animate-spin text-teal-500" size={40}/></div>;
    return (
        <div>
            <h2 className="text-xl font-semibold text-center mb-6">Elige una especialidad</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {specialties.map((spec) => {
                    const isSelected = selection.specialty?.id === spec.id;
                    return (
                        <motion.div key={spec.id} onClick={() => setSelection(s => ({ ...s, specialty: spec, doctor: null, date: null, time: null }))}
                             className={`p-4 border-2 rounded-xl text-center cursor-pointer transition-all ${isSelected ? 'border-teal-500 bg-teal-50 scale-105 shadow-lg' : 'border-gray-200 hover:border-teal-400 hover:shadow-md'}`}
                             whileHover={{ scale: 1.05 }}>
                            <Stethoscope className={`mx-auto h-10 w-10 mb-2 ${isSelected ? 'text-teal-600' : 'text-gray-500'}`} />
                            <p className={`font-semibold ${isSelected ? 'text-teal-700' : 'text-gray-700'}`}>{spec.name}</p>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};

// --- PASO 3: SELECCIÓN DE PROFESIONAL ---
const Step3Professional = ({ selection, setSelection }) => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        if (selection.specialty) {
            apiClient.get(`/appointments/doctors/${selection.specialty.id}`)
                .then(res => setDoctors(res.data))
                .catch(err => console.error("Error al cargar doctores", err))
                .finally(() => setLoading(false));
        }
    }, [selection.specialty]);

    if (loading) return <div className="flex justify-center items-center h-48"><LoaderCircle className="animate-spin text-teal-500" size={40}/></div>;
    return (
        <div>
            <h2 className="text-xl font-semibold text-center mb-6">Selecciona un profesional para <span className="text-teal-600 font-bold">{selection.specialty.name}</span></h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {doctors.map(doctor => {
                    const isSelected = selection.doctor?.id === doctor.id;
                    return (
                        <motion.div key={doctor.id} onClick={() => setSelection(s => ({ ...s, doctor, date: null, time: null }))}
                             className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${isSelected ? 'border-teal-500 bg-teal-50 scale-105 shadow-lg' : 'border-gray-200 hover:border-teal-400 hover:shadow-md'}`}
                             whileHover={{ scale: 1.02 }}>
                            <img src={doctor.avatarUrl || `https://placehold.co/100x100/E2E8F0/4A5568?text=${doctor.fullName.charAt(0)}`} alt={`Avatar de ${doctor.fullName}`} className="w-16 h-16 rounded-full mr-4" />
                            <div><p className="font-bold text-lg text-gray-800">{doctor.fullName}</p></div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};

// --- PASO 4: SELECCIÓN DE FECHA Y HORA ---
const Step4DateTime = ({ selection, setSelection }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [availableTimes, setAvailableTimes] = useState([]);
    const [loadingTimes, setLoadingTimes] = useState(false);
    const daysOfWeek = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    
    const calendarDays = useMemo(() => {
        const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
        const startingDay = firstDayOfMonth.getDay();
        const days = [];
        for (let i = 0; i < startingDay; i++) { days.push(null); }
        for (let i = 1; i <= daysInMonth; i++) { days.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i)); }
        return days;
    }, [currentDate]);

    useEffect(() => {
        if (selection.date && selection.doctor) {
            setLoadingTimes(true);
            const formattedDate = format(selection.date, 'yyyy-MM-dd');
            apiClient.get(`/appointments/slots/${selection.doctor.id}/${formattedDate}`)
                .then(res => setAvailableTimes(res.data))
                .catch(err => {
                    console.error("Error al cargar horarios:", err);
                    setAvailableTimes([]);
                })
                .finally(() => setLoadingTimes(false));
        }
    }, [selection.date, selection.doctor]);

    const handleDateSelect = (day) => {
        if (!day || day < new Date().setHours(0,0,0,0)) return;
        setSelection(s => ({ ...s, date: day, time: null }));
    };

    const changeMonth = (offset) => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* ... (código del calendario sin cambios) ... */}
            <div className="p-4 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                    <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-gray-100">&lt;</button>
                    <h3 className="font-bold text-lg">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h3>
                    <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-gray-100">&gt;</button>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center">
                    {daysOfWeek.map(day => <div key={day} className="font-medium text-xs text-gray-500">{day}</div>)}
                    {calendarDays.map((day, index) => {
                        if (!day) return <div key={index}></div>;
                        const isSelected = selection.date?.toDateString() === day.toDateString();
                        const isPast = day < new Date().setHours(0,0,0,0);
                        return (
                            <button key={index} onClick={() => handleDateSelect(day)} disabled={isPast}
                                 className={`w-10 h-10 rounded-full transition-colors ${ isPast ? 'text-gray-300 cursor-not-allowed' : isSelected ? 'bg-teal-500 text-white' : 'hover:bg-teal-100' }`}>
                                {day.getDate()}
                            </button>
                        );
                    })}
                </div>
            </div>
            <AnimatePresence>
            {selection.date && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="p-4">
                    <h3 className="font-bold text-lg mb-4 text-center">Horarios para el {format(selection.date, 'PPPP', { locale: es })}</h3>
                    {loadingTimes ? (
                        <div className="flex justify-center items-center h-32"><LoaderCircle className="animate-spin text-teal-500" size={32} /></div>
                    ) : (
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {availableTimes.length > 0 ? availableTimes.map(time => (
                                <button key={time} onClick={() => setSelection(s => ({ ...s, time }))}
                                     className={`p-2 rounded-lg font-semibold transition-colors ${selection.time === time ? 'bg-teal-500 text-white shadow-lg' : 'bg-gray-100 hover:bg-teal-100 text-gray-700'}`}>
                                    {time}
                                </button>
                            )) : <p className="col-span-full text-center text-gray-500">No hay turnos disponibles.</p>}
                        </div>
                    )}
                </motion.div>
            )}
            </AnimatePresence>
        </div>
    );
};

// --- PASO 5: CONFIRMACIÓN FINAL ---
const Step5Confirmation = ({ selection }) => {
    const { patient, specialty, doctor, date, time } = selection;
    return (
        <div>
            <h2 className="text-xl font-semibold text-center mb-6">Confirma los datos del turno</h2>
            <div className="bg-gray-50 rounded-2xl p-6 space-y-4 max-w-lg mx-auto">
                <div className="flex items-center"><Users className="w-6 h-6 mr-3 text-teal-600" /><span className="text-lg"><span className="font-bold">Paciente:</span> {patient.fullName}</span></div>
                <div className="flex items-center"><Stethoscope className="w-6 h-6 mr-3 text-teal-600" /><span className="text-lg"><span className="font-bold">Especialidad:</span> {specialty.name}</span></div>
                <div className="flex items-center"><UserIcon className="w-6 h-6 mr-3 text-teal-600" /><span className="text-lg"><span className="font-bold">Profesional:</span> {doctor.fullName}</span></div>
                <div className="flex items-center"><Calendar className="w-6 h-6 mr-3 text-teal-600" /><span className="text-lg"><span className="font-bold">Fecha:</span> {format(date, 'PPPP', { locale: es })}</span></div>
                <div className="flex items-center"><Clock className="w-6 h-6 mr-3 text-teal-600" /><span className="text-lg"><span className="font-bold">Hora:</span> {time}</span></div>
            </div>
        </div>
    );
};

// --- VISTA DE ÉXITO ---
const SuccessView = ({ onReset }) => {
    const navigate = useNavigate();
    return (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center p-8">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring', stiffness: 150 }} className="w-24 h-24 bg-blue-500 text-white rounded-full flex items-center justify-center mx-auto">
                <Send size={50} />
            </motion.div>
            <h2 className="text-3xl font-bold text-gray-800 mt-6">¡Solicitud Enviada!</h2>
            <p className="text-gray-600 mt-2">Tu solicitud de turno ha sido enviada. Recibirás una notificación por correo cuando sea confirmada.</p>
            <div className="flex justify-center gap-4 mt-8">
                <CustomButton onClick={() => navigate('/panel/turnos')} className="bg-gray-300 hover:bg-gray-400 text-gray-800">Ver Mis Turnos</CustomButton>
                <CustomButton onClick={onReset}>Solicitar Otro Turno</CustomButton>
            </div>
        </motion.div>
    );
}

// --- COMPONENTE PRINCIPAL ---
const NewAppointmentPage = () => {
    const [step, setStep] = useState(1);
    const [selection, setSelection] = useState({ patient: null, specialty: null, doctor: null, date: null, time: null });
    const [isSubmitted, setIsSubmitted] = useState(false);
    const steps = ['Paciente', 'Especialidad', 'Profesional', 'Fecha y Hora', 'Confirmar'];
    
    const handleNext = async () => {
        if (step === steps.length) {
            try {
                const [hour, minute] = selection.time.split(':');
                const appointmentDateTime = new Date(selection.date);
                appointmentDateTime.setHours(hour, minute);
                const payload = {
                    doctorId: selection.doctor.id,
                    appointmentDateTime: appointmentDateTime.toISOString(),
                    dependentId: selection.patient.id
                };
                await apiClient.post('/appointments', payload);
                setIsSubmitted(true);
            } catch (error) {
                console.error("Error al solicitar el turno:", error);
                alert("Hubo un error al solicitar tu turno. Por favor, intenta de nuevo.");
            }
        } else {
            setStep(s => Math.min(s + 1, steps.length));
        }
    };

    const handleBack = () => setStep(s => Math.max(s - 1, 1));
    
    const handleReset = () => {
        setSelection({ patient: null, specialty: null, doctor: null, date: null, time: null });
        setStep(1);
        setIsSubmitted(false);
    };
    
    const renderStepContent = () => {
        switch (step) {
            case 1: return <Step1PatientSelection selection={selection} setSelection={setSelection} />;
            case 2: return <Step2Specialty selection={selection} setSelection={setSelection} />;
            case 3: return <Step3Professional selection={selection} setSelection={setSelection} />;
            case 4: return <Step4DateTime selection={selection} setSelection={setSelection} />;
            case 5: return <Step5Confirmation selection={selection} />;
            default: return <div>Paso desconocido</div>;
        }
    };

    const isNextDisabled = () => {
        switch (step) {
            case 1: return !selection.patient;
            case 2: return !selection.specialty;
            case 3: return !selection.doctor;
            case 4: return !selection.date || !selection.time;
            case 5: return false;
            default: return true;
        }
    };

    return (
        <DashboardLayout>
            <AnimatePresence mode="wait">
            {isSubmitted ? (
                <motion.div key="success" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}}>
                    <SuccessView onReset={handleReset}/>
                </motion.div>
            ) : (
                <motion.div key="stepper" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}}>
                    <div className="bg-white p-8 rounded-2xl shadow-lg">
                        <h1 className="text-3xl font-bold text-gray-800 mb-2">Solicitar Nuevo Turno</h1>
                        <p className="text-gray-600 mb-8">Sigue los pasos para encontrar y reservar tu turno.</p>
                        <Stepper currentStep={step} steps={steps} />
                        <div className="mt-8 min-h-[300px]">
                            <AnimatePresence mode="wait">
                                <motion.div key={step} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.3 }}>
                                    {renderStepContent()}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                        <div className="flex justify-between mt-8 pt-4 border-t">
                            <CustomButton onClick={handleBack} disabled={step === 1} className="bg-gray-300 hover:bg-gray-400 text-gray-800"><ArrowLeft size={20} className="mr-2" />Atrás</CustomButton>
                            <CustomButton onClick={handleNext} disabled={isNextDisabled()}>
                                {step === steps.length ? 'Enviar Solicitud' : 'Siguiente'}
                                {step < steps.length && <Check size={20} className="ml-2" />}
                            </CustomButton>
                        </div>
                    </div>
                </motion.div>
            )}
            </AnimatePresence>
        </DashboardLayout>
    );
};

export default NewAppointmentPage;
