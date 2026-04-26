import api from './api';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  role_id: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: User;
  redirectTo?: string;
}

export const authService = {

  // LOGIN
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await api.post('/auth/login', credentials);

      // Correct values based on backend
      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }

      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  // REGISTER
  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      const response = await api.post('/auth/register', data);
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  // LOGOUT
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // GET CURRENT USER
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // CHECK AUTH
  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  },

  // FORGOT PASSWORD
  async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  // RESET PASSWORD
  async resetPassword(email: string, otp: string, newPassword: string): Promise<{ success: boolean; message: string }> {
  const response = await api.post('/auth/reset-password', {
    email,
    otp,
    new_password: newPassword,   // VERY IMPORTANT: backend expects this name
  });

  return response.data;
}
};
