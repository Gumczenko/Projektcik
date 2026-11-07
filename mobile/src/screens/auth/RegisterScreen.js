
import { useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { colors } from '../../themes/colors';

import client from '../../api/client';


export default function RegisterScreen({ navigation }) {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    setError('');

    if (!email.trim() || !password || !confirmPassword) {
      setError('Wypełnij wszystkie pola.');
      return;
    }

    if (password.length < 8) {
      setError('Hasło musi mieć minimum 8 znaków.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Podane hasła nie są identyczne.');
      return;
    }

    setLoading(true);

    try {
      await client.post('/auth/register', {
        email: email.trim(),
        password: password,
      });

      Alert.alert(
        'Sukces!',
        'Konto zostało utworzone. Możesz teraz się zalogować.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );

    } catch (err) {
      if (err.response?.status === 409) {
        setError('Ten adres e-mail jest już zarejestrowany.');
      } else if (err.response?.status === 400) {
        setError('Sprawdź poprawność e-maila i hasła.');
      } else if (err.response) {
        setError('Wystąpił błąd serwera.');
      } else {
        setError(
          'Nie można połączyć się z serwerem. ' +
          'Sprawdź, czy backend jest uruchomiony.'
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
          Utwórz konto
        </Text>

        <Text style={styles.subtitle}>
          Zarejestruj się, aby korzystać z kantoru.
        </Text>

        <View style={styles.card}>

          <Text style={styles.label}>
            Adres e-mail
          </Text>

          <TextInput
            style={styles.input}
            placeholder="np. jan@example.com"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
          />

          <Text style={styles.label}>
            Hasło
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Minimum 8 znaków"
            placeholderTextColor={colors.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="new-password"
          />

          <Text style={styles.label}>
            Powtórz hasło
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Wpisz hasło ponownie"
            placeholderTextColor={colors.textSecondary}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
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
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>
                Zarejestruj się
              </Text>
            )}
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
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 22,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: colors.text,
    marginBottom: 20,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  error: {
    color: colors.danger,
    marginBottom: 15,
    fontSize: 14,
  },
});
