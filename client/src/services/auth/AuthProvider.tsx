import React, { createContext, useContext, useEffect, useState } from 'react';
import { AuthUser } from '@slack-mini/shared';
import { authService } from './authService';

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGitHub: () => void;
  register: (email: string, username: string, displayName: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        // Check if we're coming from GitHub OAuth callback
        const urlParams = new URLSearchParams(window.location.search);
        const githubResponse = await authService.handleGitHubCallback(urlParams);
        
        if (githubResponse) {
          setUser(githubResponse.user);
          // Clean up URL params
          window.history.replaceState({}, document.title, window.location.pathname);
        } else if (authService.isAuthenticated()) {
          // Try to get current user if we have a token
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
        }
      } catch (error) {
        // User not authenticated or token expired
        authService.clearToken();
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await authService.login(email, password);
    setUser(response.user);
  };

  const loginWithGitHub = () => {
    authService.loginWithGitHub();
  };

  const register = async (email: string, username: string, displayName: string, password: string) => {
    const response = await authService.register(email, username, displayName, password);
    setUser(response.user);
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const value = {
    user,
    isLoading,
    login,
    loginWithGitHub,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};