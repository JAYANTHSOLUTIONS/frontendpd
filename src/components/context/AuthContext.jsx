import React, { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';

// 1. Define what the User object looks like


// 2. Update the Context Type to accept (token, user)


const AuthContext = createContext(undefined);

export function AuthProvider({ children }: { children: }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // On load, check if cookie exists
    const token = Cookies.get('authToken');
    const storedUser = localStorage.getItem('userProfile');

    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse user data");
      }
    }
    setIsLoading(false);
  }, []);

  // 3. Update the login implementation
  const login = (token, userData) => {
    // Save Token to Cookie
    Cookies.set('authToken', token, { expires: 1, secure: false }); 
    
    // Save User Data to LocalStorage (so we remember their name/role)
    localStorage.setItem('userProfile', JSON.stringify(userData));
    
    setUser(userData);
  };

  const logout = () => {
    Cookies.remove('authToken');
    localStorage.removeItem('userProfile');
    setUser(null);
  };

  return (
    
      {children}
    
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}