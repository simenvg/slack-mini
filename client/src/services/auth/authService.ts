import { AuthResponse, AuthUser, LoginRequest, RegisterRequest } from '@slack-mini/shared';
import { apiClient } from '../apiClient';

class AuthService {
  private tokenKey = 'slack-mini-token';

  // Redirect to GitHub OAuth
  loginWithGitHub(): void {
    window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/auth/github`;
  }

  // Handle GitHub OAuth callback
  async handleGitHubCallback(searchParams: URLSearchParams): Promise<AuthResponse | null> {
    // Check if there's token in URL params or if we're on the callback page
    const token = searchParams.get('token');
    if (token) {
      this.setToken(token);
      // Get user data
      const user = await this.getCurrentUser();
      return { user, token, expiresAt: '' };
    }
    return null;
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const loginData: LoginRequest = { email, password };
    const response = await apiClient.post<AuthResponse>('/api/auth/login', loginData);
    
    this.setToken(response.token);
    return response;
  }

  async register(email: string, username: string, displayName: string, password: string): Promise<AuthResponse> {
    const registerData: RegisterRequest = { email, username, displayName, password };
    const response = await apiClient.post<AuthResponse>('/api/auth/register', registerData);
    
    this.setToken(response.token);
    return response;
  }

  async getCurrentUser(): Promise<AuthUser> {
    const response = await apiClient.get<AuthUser>('/api/auth/me');
    return response;
  }

  logout(): void {
    this.clearToken();
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  clearToken(): void {
    localStorage.removeItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

export const authService = new AuthService();