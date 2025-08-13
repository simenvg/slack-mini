import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { ApiResponse } from '@slack-mini/shared';
import { authService } from './auth/authService';
import toast from 'react-hot-toast';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001',
      timeout: 10000,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor - add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = authService.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor - handle errors
    this.client.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        // Return just the data if it's a successful API response
        if (response.data && typeof response.data === 'object' && 'success' in response.data) {
          if (response.data.success) {
            return response.data.data;
          } else {
            throw new Error(response.data.error || 'API request failed');
          }
        }
        return response.data;
      },
      (error) => {
        if (error.response) {
          const { status, data } = error.response;
          
          // Handle 401 - unauthorized
          if (status === 401) {
            authService.clearToken();
            window.location.href = '/login';
            toast.error('Session expired. Please log in again.');
            return Promise.reject(error);
          }

          // Handle other API errors
          const message = data?.error || data?.message || 'An error occurred';
          toast.error(message);
          throw new Error(message);
        } else if (error.request) {
          // Network error
          toast.error('Network error. Please check your connection.');
          throw new Error('Network error');
        } else {
          // Other error
          toast.error('An unexpected error occurred');
          throw error;
        }
      }
    );
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.client.get(url, config);
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.client.post(url, data, config);
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.client.put(url, data, config);
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.client.delete(url, config);
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.client.patch(url, data, config);
  }
}

export const apiClient = new ApiClient();