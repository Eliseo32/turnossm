import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const COLORS = ['#0d9488', '#0ea5e9', '#8b5cf6', '#f97316', '#ef4444', '#f59e0b'];

const SpecialtyPieChart = ({ data }) => {
    // CORRECCIÓN: Si no hay datos o los datos no son un array, no renderizar nada o mostrar un mensaje.
    if (!data || !Array.isArray(data) || data.length === 0) {
        return (
            <div className="bg-white p-6 rounded-2xl shadow-lg h-96 flex items-center justify-center">
                <p className="text-gray-500">No hay datos de turnos para mostrar en el gráfico.</p>
            </div>
        );
    }

    const chartData = data.map(item => ({
        name: item.specialtyName,
        value: Number(item.count)
    }));

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg h-96">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Turnos por Especialidad</h3>
            <ResponsiveContainer width="100%" height="90%">
                <PieChart>
                    <Pie
                         data={chartData}
                         cx="50%"
                         cy="50%"
                         labelLine={false}
                         outerRadius={100}
                         fill="#8884d8"
                         dataKey="value"
                         nameKey="name"
                    >
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} turnos`, 'Cantidad']} />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};

export default SpecialtyPieChart;
