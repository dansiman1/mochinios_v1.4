import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { useToast } from '@/components/ui/use-toast';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const { toast } = useToast();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
        localStorage.removeItem('auth_token');
      }
    } catch (error) {
      console.error('Error al validar sesión:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const signIn = useCallback(async (email, password) => {
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        toast({
          variant: 'destructive',
          title: 'Error al iniciar sesión',
          description: errorData.message || 'Credenciales inválidas',
        });
        return { error: true };
      }

      const data = await res.json();
      localStorage.setItem('auth_token', data.token);
      await fetchUser();
      return { error: false };
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Error de red',
        description: err.message || 'No se pudo conectar',
      });
      return { error: true };
    }
  }, [toast, fetchUser]);

  const signOut = useCallback(() => {
    localStorage.removeItem('auth_token');
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    signIn,
    signOut,
    isAuthenticated: !!user,
  }), [user, loading, signIn, signOut]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
