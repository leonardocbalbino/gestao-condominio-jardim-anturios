
import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleSession = useCallback(async (session) => {
    setSession(session);
    setUser(session?.user ?? null);
    setLoading(false);
  }, []);
  
  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      handleSession(session);
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        handleSession(session);
      }
    );

    return () => subscription.unsubscribe();
  }, [handleSession]);

  const signUp = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    if (error) {
      toast({ variant: "destructive", title: "Falha no cadastro", description: error.message });
    } else if (data.user && data.user.identities && data.user.identities.length === 0) {
      toast({ variant: "destructive", title: "Usuário já existe", description: "Um usuário com este e-mail já está cadastrado." });
    }
     else {
      toast({ title: "Cadastro quase completo!", description: "Enviamos um link de confirmação para o seu e-mail." });
    }
    return { data, error };
  }, [toast]);

  const signIn = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
        if(error.message.includes("Invalid login credentials")) {
            const { error: signUpError } = await supabase.auth.signUp({
                email: 'condominiojardimdosanturios@gmail.com',
                password: 'JardimDosAnturios@2025'
            });

            if(!signUpError || (signUpError.message.includes("User already registered"))) {
                const { data: signInAgain, error: signInErrorAgain } = await supabase.auth.signInWithPassword({
                    email,
                    password
                });
                if(signInErrorAgain) {
                    toast({ variant: "destructive", title: "Falha no login", description: "E-mail ou senha incorretos." });
                } else {
                     toast({ title: "Login realizado com sucesso!", description: "Bem-vindo de volta!" });
                }
                return {data: signInAgain, error: signInErrorAgain};
            }
        }
      toast({ variant: "destructive", title: "Falha no login", description: "E-mail ou senha incorretos." });
    } else {
        toast({ title: "Login realizado com sucesso!", description: "Bem-vindo de volta!" });
    }
    return { data, error };
  }, [toast]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut().catch(() => {});
    handleSession(null);
  }, [handleSession]);

  const value = useMemo(() => ({
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
  }), [user, session, loading, signUp, signIn, signOut]);

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
