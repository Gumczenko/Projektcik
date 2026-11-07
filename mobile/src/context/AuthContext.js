import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';



import * as SecureStore from 'expo-secure-store';

import client, { TOKEN_KEY } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const savedToken =
          await SecureStore.getItemAsync(TOKEN_KEY);

        if (savedToken) {
          try {
            // Backend sprawdza podpis i waznosc JWT
            await client.get('/auth/me');

            if (active) {
              setToken(savedToken);
            }

          } catch (error) {
            const status = error.response?.status;

            if (status === 401 || status === 403) {
              await SecureStore.deleteItemAsync(TOKEN_KEY);
            } else {
              // Brak internetu nie usuwa sesji
              if (active) {
                setToken(savedToken);
              }
            }
          }
        }

      } catch (error) {
        console.log(
          'Nie mozna przywrocic sesji:',
          error.message
        );

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const signIn = async (newToken) => {
    await SecureStore.setItemAsync(TOKEN_KEY, newToken);
    setToken(newToken);
  };

  const signOut = async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        isLoggedIn: !!token,
        loading,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
