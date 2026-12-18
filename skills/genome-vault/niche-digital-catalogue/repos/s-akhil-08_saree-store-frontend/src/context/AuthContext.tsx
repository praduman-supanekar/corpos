import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useToast } from './ToastContext';
import { fetchApi, clearAuthTokens, getAccessToken } from '../api';

interface User {
  name: string;
  email: string;
  mobile?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, name: string, mobile?: string) => void;
  logout: () => void;
  signup: (email: string, name: string, mobile?: string) => void;
  updateUser: (updates: Partial<User>) => void;
  refreshUser: () => Promise<void>;
  authPromptMessage: string | null;
  showAuthPrompt: (msg: string) => void;
  hideAuthPrompt: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { addToast } = useToast();

  const refreshUser = async () => {
    if (!getAccessToken()) {
      setUser(null);
      return;
    }
    try {
      const data = await fetchApi('/api/auth/me/');
      if (data && data.email) {
        const fullName = [data.first_name, data.last_name].filter(Boolean).join(' ') || data.name || data.email;
        setUser({ 
          email: data.email, 
          name: fullName,
          mobile: data.mobile || data.phone || ''
        });
      } else {
        setUser(null);
      }
    } catch (e) {
      setUser(null);
    }
  };

  useEffect(() => {
    const init = async () => {
      await refreshUser();
      setIsLoading(false);
    };
    init();
  }, []);

  const login = async (email: string, name: string, mobile?: string) => {
    setUser({ email, name, mobile });
    await refreshUser();
  };

  const logout = async () => {
    try {
      await fetchApi('/api/auth/logout/', {
        method: 'POST',
      });
    } catch (e) {
      console.error('Logout API failed', e);
    } finally {
      clearAuthTokens();
      setUser(null);
    }
  };

  const signup = (email: string, name: string, mobile?: string) => {
    setUser({ email, name, mobile });
    refreshUser();
  };

  const updateUser = (updates: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...updates } : null);
    refreshUser();
  };

  const showAuthPrompt = (msg: string) => {
    addToast(msg, 'info');
  };

  const hideAuthPrompt = () => {};

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, signup, updateUser, refreshUser, authPromptMessage: null, showAuthPrompt, hideAuthPrompt }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};


