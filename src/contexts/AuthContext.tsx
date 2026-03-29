import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface UserProfile {
  id: string;
  company_id: string;
  full_name: string;
  email: string;
  is_company_admin: boolean;
  password_set: boolean;
  company: {
    id: string;
    company_name: string;
    company_type: 'super_admin' | 'supplier' | 'reseller';
  };
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  session: Session | null;
  loading: boolean;
  signIn: (companyName: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  setPassword: (password: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
    try {
      console.log('Fetching profile for userId:', userId);

      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      console.log('User data:', userData, 'Error:', userError);

      if (userError) throw userError;
      if (!userData) throw new Error('User not found');

      const { data: companyData, error: companyError } = await supabase
        .from('companies')
        .select('*')
        .eq('id', userData.company_id)
        .maybeSingle();

      console.log('Company data:', companyData, 'Error:', companyError);

      if (companyError) throw companyError;
      if (!companyData) throw new Error('Company not found');

      const profileData = {
        ...userData,
        company: {
          id: companyData.id,
          company_name: companyData.company_name,
          company_type: companyData.company_type,
        },
      };

      console.log('Setting profile:', profileData);
      setProfile(profileData as any);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setProfile(null);
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (companyName: string, email: string, password: string) => {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) throw authError;

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authData.user.id)
      .maybeSingle();

    if (userError || !userData) {
      await supabase.auth.signOut();
      throw new Error('User profile not found');
    }

    const { data: companyData, error: companyError } = await supabase
      .from('companies')
      .select('*')
      .eq('id', userData.company_id)
      .maybeSingle();

    if (companyError || !companyData) {
      await supabase.auth.signOut();
      throw new Error('Company not found');
    }

    if (companyData.company_name.toLowerCase() !== companyName.toLowerCase()) {
      await supabase.auth.signOut();
      throw new Error('Company name does not match your account');
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setProfile(null);
  };

  const setPassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;

    if (user) {
      await supabase
        .from('users')
        .update({ password_set: true })
        .eq('id', user.id);
      await refreshProfile();
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, session, loading, signIn, signOut, setPassword, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
