import { useState } from 'react';

import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { colors } from '../../theme/colors';

import client from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen({ navigation }) {

  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');

    if (!email.trim() || !password) {
      setError('Wpisz adres e-mail i hasło.');
      return;
    }

    setLoading(true);

    try {
      const response = await client.post('/auth/login', {
        email: email.trim(),
        password,
      });

      const token = response.data.token;

      if (!token) {
        throw new Error('Serwer nie zwrócił tokenu JWT');
      }

      await signIn(token);

    } catch (err) {
      if (err.response?.status === 401) {
        setError('Nieprawidłowy e-mail lub hasło.');
      } else if (err.response?.status === 400) {
        setError('Sprawdź poprawność danych.');
      } else if (err.response) {
        setError('Wystąpił błąd serwera.');
      } else {
        setError(
          'Nie udało się zalogować. ' +
          'Sprawdź połączenie z serwerem.'
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >

        <Text style={styles.title}>
          Witaj ponownie!
        </Text>

        <Text style={styles.subtitle}>
          Zaloguj się do swojego kantoru.
        </Text>

        <View style={styles.card}>

          <Text style={styles.label}>
            Adres e-mail
          </Text>

          <TextInput
            style={styles.input}
            placeholder="np. jan@example.com"
            placeholderTextColor={colors.textSecondary}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>
            Hasło
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Wpisz hasło"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            autoComplete="current-password"
            value={password}
            onChangeText={setPassword}
          />

          {error ? (
            <Text style={styles.error}>
              {error}
            </Text>
          ) : null}

          <Pressable
            style={[
              styles.button,
              loading && styles.disabledButton,
            ]}
            disabled={loading}
            onPress={handleLogin}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>
                Zaloguj się
              </Text>
            )}
          </Pressable>

          <Pressable
            style={styles.registerButton}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.registerText}>
              Nie masz konta? Zarejestruj się
            </Text>
          </Pressable>

        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: 28,
  },
  card: {
    padding: 22,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    color: colors.text,
    fontSize: 16,
    marginBottom: 20,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    marginBottom: 15,
  },
  registerButton: {
    alignItems: 'center',
    marginTop: 24,
    paddingVertical: 8,
  },
  registerText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
});
