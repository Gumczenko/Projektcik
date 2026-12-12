import { useRef, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import client from '../../api/client';
import { colors } from '../../theme/colors';

const formatAmount = (value) =>
  Number(value).toFixed(2).replace('.', ',');

const formatRate = (value) =>
  Number(value).toFixed(4).replace('.', ',');

export default function ExchangeSummaryScreen({
  route,
  navigation,
}) {

  const { exchange, quote } = route.params || {};

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState(false);
  const [requiresNewQuote, setRequiresNewQuote] =
    useState(false);

  const submitting = useRef(false);

  const handleConfirm = async () => {
    if (
      submitting.current ||
      completed ||
      requiresNewQuote
    ) {
      return;
    }

    submitting.current = true;
    setLoading(true);
    setError('');

    try {
      await client.post('/exchange/execute', {
        exchange,
        expectedRate: quote.appliedRate,
        expectedTableNumber: quote.tableNumber,
      });

      setCompleted(true);

      Alert.alert(
        'Wymiana zakończona!',
        `Otrzymano ${formatAmount(quote.toAmount)} ` +
        `${quote.toCurrency}.`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ],
        { cancelable: false }
      );

    } catch (err) {
      const status = err.response?.status;

      if (status === 422) {
        setError('Nie masz wystarczających środków.');

      } else if (status === 409) {
        setRequiresNewQuote(true);

        setError(
          'Nie można wykonać wymiany na tych warunkach. ' +
          'Wróć i pobierz nową wycenę.'
        );

      } else if (status === 401) {
        setError('Sesja wygasła. Zaloguj się ponownie.');

      } else if (status === 502) {
        setError('Nie można teraz pobrać kursu z NBP.');

      } else {
        setRequiresNewQuote(true);

        setError(
          'Nie udało się potwierdzić wyniku operacji. ' +
          'Sprawdź portfel i historię przed ponowieniem.'
        );
      }

    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  if (!exchange || !quote) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>
          Brak danych transakcji.
        </Text>

        <Pressable
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelText}>
            Wróć
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >

      <Text style={styles.title}>
        Podsumowanie wymiany
      </Text>

      <Text style={styles.subtitle}>
        Sprawdź szczegóły przed potwierdzeniem.
      </Text>

      <View style={styles.card}>

        <Text style={styles.operation}>
          {quote.type === 'BUY'
            ? 'Kupno waluty'
            : 'Sprzedaż waluty'}
        </Text>

        <Text style={styles.label}>
          Oddajesz
        </Text>

        <Text style={styles.amount}>
          {formatAmount(quote.fromAmount)}{' '}
          {quote.fromCurrency}
        </Text>

        <Text style={styles.arrow}>
          ↓
        </Text>

        <Text style={styles.label}>
          Otrzymujesz
        </Text>

        <Text style={styles.received}>
          {formatAmount(quote.toAmount)}{' '}
          {quote.toCurrency}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.detail}>
          Kurs: 1 {quote.currency} ={' '}
          {formatRate(quote.appliedRate)} PLN
        </Text>

        <Text style={styles.detail}>
          Data kursu: {quote.effectiveDate}
        </Text>

        <Text style={styles.detail}>
          Tabela NBP: {quote.tableNumber}
        </Text>

      </View>

      {error ? (
        <Text style={styles.error}>
          {error}
        </Text>
      ) : null}

      <Pressable
        style={[
          styles.confirmButton,
          (loading || completed || requiresNewQuote) &&
            { opacity: 0.5 },
        ]}
        disabled={
          loading || completed || requiresNewQuote
        }
        onPress={handleConfirm}
      >
        {loading ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <Text style={styles.confirmText}>
            {completed
              ? 'Wymiana wykonana'
              : 'Potwierdź wymianę'}
          </Text>
        )}
      </Pressable>

      <Pressable
        style={styles.cancelButton}
        disabled={loading}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.cancelText}>
          {completed
            ? 'Wróć'
            : 'Anuluj i wróć'}
        </Text>
      </Pressable>

    </ScrollView>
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
    fontSize: 27,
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
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
  },
  operation: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 24,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: 6,
  },
  amount: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
  },
  arrow: {
    fontSize: 28,
    color: colors.primary,
    marginVertical: 12,
  },
  received: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.success,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 22,
  },
  detail: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  confirmButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  confirmText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  cancelText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 15,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    marginTop: 16,
    lineHeight: 21,
  },
});
