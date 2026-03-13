import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check local storage for logged-in user and token
        const checkAuth = async () => {
            const storedUser = localStorage.getItem('currentUser');
            if (storedUser) {
                try {
                    const parsed = JSON.parse(storedUser);
                    setUser(parsed);
                    // Optionally verify token with GET /api/auth/me
                    // but for smooth UX we can just set it and let interceptors handle 401s
                } catch (e) {
                    console.error("Failed to parse user");
                }
            }
            setLoading(false);
        };
        checkAuth();
    }, []);

    const login = async (email, password) => {
        try {
            const { data } = await api.post('/auth/login', { email, password });
            const userObj = {
                id: data._id,
                name: data.name,
                email: data.email,
                role: data.role.charAt(0).toUpperCase() + data.role.slice(1), // Match frontend format ('Admin' or 'Worker')
                linkedWorkerId: data.linkedWorkerId, // The _id of the linked worker, or populated obj
                token: data.token
            };
            setUser(userObj);
            localStorage.setItem('currentUser', JSON.stringify(userObj));
            toast.success(`Welcome back, ${userObj.name}!`);
            return true;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Invalid email or password');
            return false;
        }
    };

    const signup = async (name, email, password, role) => {
        try {
            // Frontend role is 'Admin' or 'Worker', backend expects 'admin' or 'worker'
            const dbRole = role.toLowerCase();
            await api.post('/auth/register', { name, email, password, role: dbRole });
            toast.success('Account created successfully! Please login.');
            return true;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create account');
            return false;
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('currentUser');
        toast.success('Logged out successfully');
    };

    // Note: We'll add logic to update linkedWorkerId later when worker links their profile

    return (
        <AuthContext.Provider value={{ user, setUser, loading, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
