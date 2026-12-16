import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const Context = createContext();
export const useAuth = () => useContext(Context);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!localStorage.getItem('token'));

  useEffect(() => {
    if (!ready) {
      api
        .get('/auth/me')
        .then((r) => setUser(r.data))
        .catch(() => {})
        .finally(() => setReady(true));
    }
  }, []);

  const signIn = async (path, values) => {
    const { data } = await api.post(`/auth/${path}`, values);
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data.user;
  };

  const updateProfile = async (name) => {
    const { data } = await api.put('/auth/me', { name });
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const toggleSavedDestination = async (slug) => {
    const { data } = await api.post(`/saved-destinations/${slug}`);
    setUser((prev) => (prev ? { ...prev, savedDestinations: data.savedDestinations } : prev));
    return data.saved;
  };

  const savedDestinations = user?.savedDestinations || [];

  return (
    <Context.Provider
      value={{
        user,
        ready,
        signIn,
        updateProfile,
        logout,
        savedDestinations,
        toggleSavedDestination,
      }}
    >
      {children}
    </Context.Provider>
  );
}
