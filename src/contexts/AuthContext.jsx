import React, { createContext, useState, useEffect, useContext, useMemo } from 'react';
import { supabase } from '../services/supabaseClient.js';

const AuthContext = createContext();
const initial = { session: null, profile: null, loading: true };

export function AuthProvider({ children }) {
  const [state, setState] = useState(initial);
  useEffect(() => {
    let mounted = true;
    let revision = 0;
    let currentUser;
    let timer;
    let startupTimer;
    let loadedProfile = null;
    const apply = (session) => {
      if (!mounted) return;
      clearTimeout(startupTimer);
      const userId = session?.user?.id;
      // Token refreshes and repeated SIGNED_IN events must not reset the UI.
      if (userId && userId === currentUser && loadedProfile) {
        setState({ session, profile: loadedProfile, loading: false });
        return;
      }
      const run = ++revision;
      clearTimeout(timer);
      currentUser = userId;
      loadedProfile = null;
      if (!userId) {
        setState({ session: null, profile: null, loading: false });
        return;
      }
      setState({ session, profile: null, loading: true });
      // Run database calls outside the auth callback to avoid auth-lock deadlocks.
      timer = setTimeout(async () => {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        try {
          const { data, error } = await supabase.from('profiles').select('*')
            .eq('id', userId).abortSignal(controller.signal).single();
          if (error) throw error;
          if (mounted && run === revision) {
            loadedProfile = data;
            setState({ session, profile: data, loading: false });
          }
        } catch (error) {
          console.error('Unable to load profile:', error);
          if (mounted && run === revision) setState({ session, profile: null, loading: false });
        } finally {
          clearTimeout(timeout);
        }
      }, 0);
    };
    // Supabase emits INITIAL_SESSION when its stored session is ready.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      apply(session);
    });
    startupTimer = setTimeout(() => {
      if (mounted && revision === 0) setState({ session: null, profile: null, loading: false });
    }, 15000);
    return () => {
      mounted = false;
      ++revision;
      clearTimeout(timer);
      clearTimeout(startupTimer);
      subscription.unsubscribe();
    };
  }, []);
  const value = useMemo(() => state, [state]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
