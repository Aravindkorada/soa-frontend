import React, { createContext, useContext, useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('apothecary_token'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('apothecary_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await axiosInstance.post('/api/users/login', { email, password });
      const data = response.data;
      setToken(data.token);
      const userData = {
        id: data.userId,
        name: data.name,
        email: data.email,
        role: data.role,
      };
      setUser(userData);
      localStorage.setItem('apothecary_token', data.token);
      localStorage.setItem('apothecary_user', JSON.stringify(userData));
      return { success: true, user: userData };
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed. Please verify credentials.';
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, phone) => {
    setLoading(true);
    try {
      const response = await axiosInstance.post('/api/users/register', {
        name,
        email,
        password,
        phone,
      });
      const data = response.data;
      setToken(data.token);
      const userData = {
        id: data.userId,
        name: data.name,
        email: data.email,
        role: data.role,
      };
      setUser(userData);
      localStorage.setItem('apothecary_token', data.token);
      localStorage.setItem('apothecary_user', JSON.stringify(userData));
      return { success: true, user: userData };
    } catch (error) {
      const msg = error.response?.data?.message || 'Registration failed.';
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('apothecary_token');
    localStorage.removeItem('apothecary_user');
  };

  const isAdmin = user?.role === 'ADMIN';
  const isCustomer = user?.role === 'CUSTOMER';
  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        login,
        register,
        logout,
        isAdmin,
        isCustomer,
        isAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
