import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add access token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to handle expired tokens and refresh them
api.interceptors.response.use(
  async (response) => {
    // If backend returns HTTP 200 but has Unauthenticated code "1005"
    if (response.data?.code === '1005') {
      const originalRequest = response.config as any;
      if (!originalRequest._retry) {
        originalRequest._retry = true;
        try {
          const refreshToken = localStorage.getItem('refreshToken');
          if (refreshToken) {
            const res = await axios.post('http://localhost:8080/api/auth/refresh-token', { refreshToken });
            if (res.data?.code === '1000') {
              const { accessToken, tokenType } = res.data.result;
              localStorage.setItem('accessToken', accessToken);
              if (tokenType) localStorage.setItem('tokenType', tokenType);
              
              // Retry the original request
              originalRequest.headers.Authorization = `Bearer ${accessToken}`;
              return api(originalRequest);
            }
          }
        } catch (refreshError) {
          console.error('Refresh token failed', refreshError);
        }
        
        // Clear storage and logout if refresh fails
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(new Error('Unauthenticated'));
      }
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          // Attempt token refresh
          const res = await axios.post('http://localhost:8080/api/auth/refresh-token', { refreshToken });
          if (res.data?.code === '1000') {
            const { accessToken, tokenType } = res.data.result;
            localStorage.setItem('accessToken', accessToken);
            if (tokenType) localStorage.setItem('tokenType', tokenType);
            
            // Retry the original request
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return api(originalRequest);
          }
        }
      } catch (refreshError) {
        console.error('Refresh token expired or failed', refreshError);
      }
      
      // Clear storage and logout if refresh fails
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
