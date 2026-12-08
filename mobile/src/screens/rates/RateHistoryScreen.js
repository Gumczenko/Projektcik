
import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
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

const formatDate = (date) => {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    date.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const dateDaysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return formatDate(date);
};

const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(
    `${value}T00:00:00Z`
  );

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
};

const formatRate = (value) =>
  Number(value).toFixed(4).replace('.', ',');

export default function RateHistoryScreen({ route }) {

  const initialCurrency =
    route.params?.currency || 'EUR';

  const [currency, setCurrency] =
    useState(initialCurrency);

  const [from, setFrom] =
    useState(() => dateDaysAgo(29));

  const [to, setTo] =
    useState(() => dateDaysAgo(0));

  const [query, setQuery] = useState(() => ({
    currency: initialCurrency,
    from: dateDaysAgo(29),
    to: dateDaysAgo(0),
  }));

  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadHistory = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await client.get(
          '/rates/history',
          {
            params: query,
          }
        );

        if (active) {
          setRates(
            [...response.data.rates].reverse()
          );
        }

      } catch (err) {
        if (active) {
          setRates([]);

          if (err.response?.status === 400) {
            setError(
              'Nieprawidłowy zakres dat lub waluta.'
            );
          } else if (err.response?.status === 502) {
            setError(
              'Nie można pobrać historii z NBP.'
            );
          } else {
            setError(
              'Brak połączenia z backendem.'
            );
          }
        }

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadHistory();

    return () => {
      active = false;
    };

  }, [query]);

  const handleSearch = () => {
    setError('');

    const start = from.trim();
    const end = to.trim();

    if (!isValidDate(start) || !isValidDate(end)) {
      setError(
        'Podaj daty w formacie RRRR-MM-DD.'
      );
      return;
    }

    if (start > end) {
      setError(
        'Data początkowa nie może być późniejsza.'
      );
      return;
    }

    if (end > formatDate(new Date())) {
      setError(
        'Nie można wybrać przyszłej daty.'
      );
      return;
    }

    const days =
      (
        Date.parse(`${end}T00:00:00Z`) -
        Date.parse(`${start}T00:00:00Z`)
      ) / 86400000;

    if (days > 92) {
      setError(
        'Jednorazowo można pobrać maksymalnie 93 dni.'
      );
      return;
    }

    setQuery({
      currency,
      from: start,
      to: end,
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>
        Kursy archiwalne
      </Text>

      <Text style={styles.subtitle}>
        Wybierz walutę i okres publikacji
        kursów z tabeli C NBP.
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>
          Waluta
        </Text>

        <View style={styles.currencyRow}>
          {CURRENCIES.map((code) => (
            <Pressable
              key={code}
              style={[
                styles.currencyButton,
                currency === code &&
                  styles.selectedCurrency,
              ]}
              onPress={() => setCurrency(code)}
            >
              <Text
                style={[
                  styles.currencyText,
                  currency === code &&
                    styles.selectedText,
                ]}
              >
                {code}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>
          Data od (RRRR-MM-DD)
        </Text>

        <TextInput
          style={styles.input}
          value={from}
          onChangeText={setFrom}
          placeholder="2026-11-01"
          placeholderTextColor={colors.textSecondary}
          autoCapitalize="none"
        />

        <Text style={styles.label}>
          Data do (RRRR-MM-DD)
        </Text>

        <TextInput
          style={styles.input}
          value={to}
          onChangeText={setTo}
          placeholder="2026-11-30"
          placeholderTextColor={colors.textSecondary}
          autoCapitalize="none"
        />

        <Text style={styles.hint}>
          Maksymalny okres: 93 dni.
        </Text>

        <Pressable
          style={styles.button}
          onPress={handleSearch}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            Pobierz historię
          </Text>
        </Pressable>
      </View>

      {error ? (
        <Text style={styles.error}>
          {error}
        </Text>
      ) : null}

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={styles.loading}
        />
      ) : !error ? (
        <>
          <Text style={styles.sectionTitle}>
            Notowania {query.currency}
          </Text>

          <Text style={styles.subtitle}>
            {rates.length} wyników z okresu{' '}
            {query.from} – {query.to}
          </Text>

          {rates.length === 0 ? (
            <View style={styles.rateCard}>
              <Text style={styles.empty}>
                Brak notowań w wybranym okresie.
              </Text>
            </View>
          ) : (
            rates.map((item) => (
              <View
                key={`${item.effectiveDate}-${item.tableNumber}`}
                style={styles.rateCard}
              >
                <Text style={styles.rateDate}>
                  {item.effectiveDate}
                </Text>

                <View style={styles.rateRow}>
                  <View style={styles.rateColumn}>
                    <Text style={styles.rateLabel}>
                      Kupno (bid)
                    </Text>

                    <Text style={styles.rateValue}>
                      {formatRate(item.bid)} zł
                    </Text>
                  </View>

                  <View style={styles.rateColumn}>
                    <Text style={styles.rateLabel}>
                      Sprzedaż (ask)
                    </Text>

                    <Text style={styles.rateValue}>
                      {formatRate(item.ask)} zł
                    </Text>
                  </View>
                </View>

                <Text style={styles.tableNumber}>
                  Tabela: {item.tableNumber}
                </Text>
              </View>
            ))
          )}
        </>
      ) : null}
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
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 18,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 20,
    marginBottom: 22,
  },
  label: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 14,
    marginBottom: 10,
  },
  currencyRow: {
    flexDirection: 'row',
    gap: 7,
    marginBottom: 22,
  },
  currencyButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 11,
  },
  selectedCurrency: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  currencyText: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 13,
  },
  selectedText: {
    color: colors.white,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 13,
    fontSize: 16,
    color: colors.text,
    marginBottom: 18,
  },
  hint: {
    color: colors.textSecondary,
    fontSize: 12,
    marginBottom: 18,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    marginBottom: 18,
  },
  loading: {
    marginTop: 24,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
  },
  rateCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
  },
  rateDate: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 14,
  },
  rateRow: {
    flexDirection: 'row',
    gap: 12,
  },
  rateColumn: {
    flex: 1,
  },
  rateLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    marginBottom: 6,
  },
  rateValue: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  tableNumber: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 14,
  },
  empty: {
    color: colors.textSecondary,
    fontSize: 14,
  },
});
