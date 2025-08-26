import { useState, useEffect } from 'react';

// Este hook toma un valor y un retraso en milisegundos
export function useDebounce(value, delay) {
  // Estado para guardar el valor "retrasado"
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Configura un temporizador para actualizar el valor después del retraso
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Limpia el temporizador si el valor cambia (o si el componente se desmonta)
    // Esto evita que el valor se actualice si el usuario sigue escribiendo
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]); // Solo se vuelve a ejecutar si el valor o el retraso cambian

  return debouncedValue;
}
