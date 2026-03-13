import axios from 'axios';

const api = axios.create({
    baseURL: 'https://worker-backend-cb7r.onrender.com/api',
});

// Add a request interceptor for JWT
api.interceptors.request.use(
    (config) => {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        if (user && user.token) {
            config.headers.Authorization = `Bearer ${user.token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
