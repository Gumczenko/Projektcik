
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const TOKEN_KEY = 'kantor_jwt';

// Adres komputera, na którym działa Expo
const expoHost = Constants.expoConfig?.hostUri?.split(':')[0];

// Android Emulator używa specjalnego adresu hosta
const host =
  Platform.OS === 'android' &&
  (!expoHost || expoHost === 'localhost' || expoHost === '127.0.0.1')
    ? '10.0.2.2'
    : expoHost || 'localhost';

// Automatyczny adres backendu
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  `http://${host}:8080`;

const client = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 10000,
});

// Dodawanie tokenu JWT do żądań
client.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default client;
