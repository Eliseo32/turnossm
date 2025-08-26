import React, { createContext, useState, useContext, useEffect } from 'react';
import apiClient from '../api/apiClient';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.exp * 1000 > Date.now()) {
          loginWithToken(token);
        } else {
          logout();
        }
      } catch (error) {
        console.error("Token inválido:", error);
        logout();
      }
    }
    setLoading(false);
  }, []);

  const loginWithToken = (token) => {
      localStorage.setItem('token', token);
      const decoded = jwtDecode(token);
      // Guardar toda la info relevante del token en el estado del usuario
      setUser({ 
          id: decoded.id, 
          role: decoded.role, 
          fullName: decoded.fullName,
          healthCenterId: decoded.healthCenterId // Importante para el admin de centro
      });
      setIsAuthenticated(true);
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  const register = async (userData) => {
    try {
      const response = await apiClient.post('/auth/register', userData);
      const { token } = response.data;
      loginWithToken(token);
      return { success: true, user: response.data.user };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Error en el registro.' };
    }
  };

  const login = async (email, password) => {
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      const { token } = response.data;
      loginWithToken(token);
      return { success: true, user: response.data.user };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Email o contraseña incorrectos.' };
    }
  };
  
  const doctorLogin = async (email, password) => {
    try {
      const response = await apiClient.post('/auth/doctor/login', { email, password });
      const { token } = response.data;
      loginWithToken(token);
      return { success: true, user: response.data.user };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Email o contraseña incorrectos.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete apiClient.defaults.headers.common['Authorization'];
    setUser(null);
    setIsAuthenticated(false);
  };

  const value = { isAuthenticated, user, loading, login, logout, register, loginWithToken, doctorLogin };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
