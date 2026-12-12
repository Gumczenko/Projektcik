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

import client from '../../api/client';
import { colors } from '../../theme/colors';

const CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF'];

export default function ExchangeScreen({ navigation }) {

  const [type, setType] = useState('BUY');
  const [currency, setCurrency] = useState('EUR');
  const [amount, setAmount] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleQuote = async () => {
    setError('');

    const normalized = amount.trim().replace(',', '.');

    if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
      setError('Wpisz poprawną kwotę.');
      return;
    }

    const value = Number(normalized);

    if (
      !Number.isFinite(value) ||
      value < 0.01 ||
      value > 100000
    ) {
      setError('Kwota musi wynosić od 0,01 do 100 000.');
      return;
    }

    setLoading(true);

    const exchange = {
      type,
      currency,
      amount: normalized,
    };

    try {
      const response = await client.post(
        '/exchange/quote',
        exchange
      );

      navigation.navigate('ExchangeSummary', {
        exchange,
        quote: response.data,
      });

    } catch (err) {
      const status = err.response?.status;

      if (status === 401) {
        setError('Sesja wygasła. Zaloguj się ponownie.');
      } else if (status === 502) {
        setError('Nie można pobrać kursów z NBP.');
      } else if (status === 400) {
        setError('Nieprawidłowa kwota lub waluta.');
      } else {
        setError('Nie udało się obliczyć wymiany.');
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
          Wymiana walut
        </Text>

        <Text style={styles.subtitle}>
          Kupuj i sprzedawaj waluty według kursów NBP.
        </Text>

        <View style={styles.card}>

          <Text style={styles.label}>
            Rodzaj transakcji
          </Text>

          <View style={styles.row}>
            {['BUY', 'SELL'].map((item) => (
              <Pressable
                key={item}
                disabled={loading}
                onPress={() => setType(item)}
                style={[
                  styles.option,
                  type === item && styles.selected,
                ]}
              >
                <Text style={[
                  styles.optionText,
                  type === item && styles.selectedText,
                ]}>
                  {item === 'BUY' ? 'Kupuję' : 'Sprzedaję'}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>
            Wybierz walutę
          </Text>

          <View style={styles.row}>
            {CURRENCIES.map((code) => (
              <Pressable
                key={code}
                disabled={loading}
                onPress={() => setCurrency(code)}
                style={[
                  styles.option,
                  currency === code && styles.selected,
                ]}
              >
                <Text style={[
                  styles.optionText,
                  currency === code && styles.selectedText,
                ]}>
                  {code}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>
            Ile {currency} chcesz{' '}
            {type === 'BUY' ? 'kupić' : 'sprzedać'}?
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
              {currency}
            </Text>
          </View>

          <Text style={styles.hint}>
            {type === 'BUY'
              ? `PLN → ${currency}`
              : `${currency} → PLN`}
          </Text>

          {error ? (
            <Text style={styles.error}>
              {error}
            </Text>
          ) : null}

          <Pressable
            style={[
              styles.button,
              loading && { opacity: 0.6 },
            ]}
            disabled={loading}
            onPress={handleQuote}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>
                Oblicz wymianę
              </Text>
            )}
          </Pressable>

        </View>

        <Text style={styles.notice}>
          Przed wykonaniem transakcji zobaczysz
          dokładną kwotę i zastosowany kurs.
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
    lineHeight: 22,
    marginBottom: 24,
  },
  card: {
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
    fontSize: 15,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  option: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  selected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 13,
  },
  selectedText: {
    color: colors.white,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    fontSize: 24,
    paddingVertical: 16,
    color: colors.text,
  },
  currency: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  hint: {
    marginTop: 12,
    color: colors.textSecondary,
    fontSize: 14,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
  error: {
    color: colors.danger,
    marginTop: 14,
    fontSize: 14,
  },
  notice: {
    marginTop: 22,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
