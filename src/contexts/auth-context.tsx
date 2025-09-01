
"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { db, type User } from '@/db/db';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  needsRegistration: boolean;
  showWelcome: boolean;
  setShowWelcome: React.Dispatch<React.SetStateAction<boolean>>;
  login: (password: string) => Promise<void>;
  logout: () => void;
  register: (name: string, password: string) => Promise<void>;
  switchUserAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [needsRegistration, setNeedsRegistration] = useState<boolean>(false);
  const [showWelcome, setShowWelcome] = useState<boolean>(false);

  const router = useRouter();
  const { toast } = useToast();

  const checkUserStatus = useCallback(async () => {
    setIsLoading(true);
    try {
      // Prioritize checking session storage for a faster and more consistent experience
      const loggedInUserId = sessionStorage.getItem('loggedInUser');
      if (loggedInUserId) {
        const storedUser = await db.users.get(JSON.parse(loggedInUserId));
        if (storedUser) {
          setUser(storedUser);
          setIsAuthenticated(true);
          setNeedsRegistration(false);
          setIsLoading(false);
          return;
        }
      }

      // If no session, check if any user exists to determine if registration is needed
      const userCount = await db.users.count();
      if (userCount === 0) {
        setNeedsRegistration(true);
        setIsAuthenticated(false);
        setUser(null);
      } else {
        const storedUser = await db.users.toCollection().first();
        setUser(storedUser || null);
        setIsAuthenticated(false);
        setNeedsRegistration(false);
      }
    } catch (error) {
      console.error("Error checking user status:", error);
      setNeedsRegistration(true); // Fallback to registration in case of error
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkUserStatus();
  }, [checkUserStatus]);

  const login = async (password: string) => {
    if (!user) {
      toast({ variant: "destructive", title: "Erro de Login", description: "Usuário não encontrado." });
      return;
    }
    
    // NOTE: In a real app, use a secure hashing algorithm like Argon2 or bcrypt.
    if (password === user.password) {
      setIsAuthenticated(true);
      sessionStorage.setItem('loggedInUser', JSON.stringify(user.id));
      setShowWelcome(true);
      router.push('/');
    } else {
      toast({ variant: "destructive", title: "Senha Incorreta", description: "A senha que você digitou está incorreta." });
    }
  };

  const register = async (name: string, password: string) => {
    const newUser: User = { id: 1, name, password };
    await db.users.add(newUser);
    setUser(newUser);
    setIsAuthenticated(true);
    setNeedsRegistration(false);
    sessionStorage.setItem('loggedInUser', JSON.stringify(newUser.id));
    setShowWelcome(true);
    router.push('/');
  };

  const logout = () => {
    sessionStorage.removeItem('loggedInUser');
    setIsAuthenticated(false);
    setUser(null); 
    checkUserStatus(); // Re-check to show the correct login screen
  };

  const switchUserAccount = async () => {
    await db.users.clear(); // Clears only the users table
    sessionStorage.removeItem('loggedInUser');
    setUser(null);
    setIsAuthenticated(false);
    setNeedsRegistration(true);
    toast({
        title: "Usuário removido",
        description: "Você agora pode cadastrar uma nova conta."
    });
  }

  const value = {
    user,
    isAuthenticated,
    isLoading,
    needsRegistration,
    login,
    logout,
    register,
    showWelcome,
    setShowWelcome,
    switchUserAccount,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
