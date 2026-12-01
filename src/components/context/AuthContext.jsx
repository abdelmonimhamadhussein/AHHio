import { createContext, useState, useEffect, useContext } from "react";
import { supabase } from "../../lib/supabase.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [seller, setSeller] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async (authUser) => {
    const { data: userData } = await supabase.from('profiles').select('*').eq('id', authUser.id).single();
    setUser(userData);

    if (userData?.role === 'vendor') {
      const { data: sellerData } = await supabase
        .from('tenants')
        .select('id, owner_id, store_name, slug, description, city, delivery_fee, phone, whatsapp_number, instagram, logo_url, banner_url, theme_color, status, plan, rating, is_verified')
        .eq('owner_id', authUser.id)
        .maybeSingle();
      setSeller(sellerData);
    } else {
      setSeller(null);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) fetchUserData(session.user);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        fetchUserData(session.user);
      } else {
        setUser(null);
        setSeller(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUpCustomer = async (email, password, name) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;

    await supabase.from('profiles').insert({
      id: data.user.id,
      email,
      name,
    });
    return data;
  };

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSeller(null);
  };

  const value = {
    user,
    seller,
    signUpCustomer,
    loading,
    signIn,
    signOut,
    isSeller: user?.role === 'vendor',
    isCustomer: user?.role === 'user',
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
