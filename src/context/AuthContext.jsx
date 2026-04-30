import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/authApi';

// Define the shape of your User object (matches your Backend DTO)



const AuthContext = createContext(undefined);

export function AuthProvider({ children }: { children: }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

  // 1. On mount (or token change), fetch the user profile
  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      try {
        const userData = await authApi.getCurrentUser(token);
        setUser(userData);
      } catch (error) {
        console.error("Auth Error:", error);
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [token]);

  // 2. Login Action
  const login = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };

  // 3. Logout Action
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    
      {children}
    
  );
}

// Custom hook for easy access
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}