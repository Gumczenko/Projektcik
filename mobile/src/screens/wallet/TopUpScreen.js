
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

import client from '../../api/client';
import { colors } from '../../theme/colors';

export default function TopUpScreen({ navigation }) {

  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTopUp = async () => {
    setError('');

    const normalized = amount.trim().replace(',', '.');

    if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
      setError(
        'Podaj poprawną kwotę, np. 100 lub 100,50.'
      );
      return;
    }

    const value = Number(normalized);

    if (
      !Number.isFinite(value) ||
      value < 0.01 ||
      value > 100000
    ) {
      setError(
        'Kwota musi wynosić od 0,01 do 100 000 PLN.'
      );
      return;
    }

    setLoading(true);

    try {
      const response = await client.post(
        '/wallet/top-up',
        {
          amount: normalized,
        }
      );

      const newBalance = Number(
        response.data.balance
      ).toFixed(2).replace('.', ',');

      Alert.alert(
        'Doładowanie wykonane!',
        `Twoje nowe saldo to ${newBalance} PLN.`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );

    } catch (err) {
      if (err.response?.status === 400) {
        setError('Nieprawidłowa kwota doładowania.');
      } else if (err.response?.status === 401) {
        setError('Sesja wygasła. Zaloguj się ponownie.');
      } else if (err.response) {
        setError('Serwer nie mógł wykonać doładowania.');
      } else {
        setError(
          'Brak połączenia z backendem Spring Boot.'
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
          Doładuj konto
        </Text>

        <Text style={styles.subtitle}>
          Symulowane zasilenie portfela w PLN.
        </Text>

        <View style={styles.card}>

          <Text style={styles.label}>
            Kwota doładowania
          </Text>

          <View style={styles.amountRow}>
            <TextInput
              style={styles.input}
              placeholder="np. 100,00"
              placeholderTextColor={colors.textSecondary}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
              editable={!loading}
            />

            <Text style={styles.currency}>
              PLN
            </Text>
          </View>

          <Text style={styles.hint}>
            Minimalna kwota: 0,01 PLN
          </Text>

          <Text style={styles.hint}>
            Maksymalna kwota: 100 000 PLN
          </Text>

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
            onPress={handleTopUp}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>
                Potwierdź doładowanie
              </Text>
            )}
          </Pressable>

        </View>

        <Text style={styles.notice}>
          To operacja testowa. Nie są pobierane
          prawdziwe pieniądze ani dane karty.
        </Text>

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
    padding: 20,
    paddingBottom: 40,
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
    marginBottom: 24,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 22,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    fontSize: 22,
    color: colors.text,
    paddingVertical: 16,
  },
  currency: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  hint: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 5,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    marginTop: 14,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  notice: {
    color: colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 24,
  },
});
