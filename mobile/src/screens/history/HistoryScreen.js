import { useCallback, useState } from 'react';

import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import client from '../../api/client';
import { colors } from '../../theme/colors';

const TYPES = {
  TOP_UP: 'Doładowanie',
  BUY: 'Kupno waluty',
  SELL: 'Sprzedaż waluty',
};

const FILTERS = [
  { code: 'ALL', label: 'Wszystkie' },
  { code: 'TOP_UP', label: 'Doładowania' },
  { code: 'BUY', label: 'Kupno' },
  { code: 'SELL', label: 'Sprzedaż' },
];

const formatAmount = (value) =>
  Number(value).toFixed(2).replace('.', ',');

const formatDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString('pl-PL');
};

export default function HistoryScreen() {

  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await client.get('/transactions');
      setTransactions(response.data);

    } catch (err) {
      setTransactions([]);

      setError(
        err.response?.status === 401
          ? 'Sesja wygasła. Zaloguj się ponownie.'
          : 'Nie udało się pobrać historii.'
      );

    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  const filtered = transactions.filter(
    (item) => filter === 'ALL' || item.type === filter
  );

  const renderTransaction = ({ item }) => (
    <View style={styles.card}>

      <View style={styles.cardHeader}>
        <Text style={styles.type}>
          {TYPES[item.type] || item.type}
        </Text>

        <Text style={styles.id}>
          #{item.id}
        </Text>
      </View>

      <Text style={styles.date}>
        {formatDate(item.createdAt)}
      </Text>

      <View style={styles.divider} />

      {item.fromAmount != null ? (
        <View style={styles.amountRow}>
          <Text style={styles.label}>
            Oddano
          </Text>

          <Text style={styles.minus}>
            -{formatAmount(item.fromAmount)}{' '}
            {item.fromCurrency}
          </Text>
        </View>
      ) : null}

      <View style={styles.amountRow}>
        <Text style={styles.label}>
          Otrzymano
        </Text>

        <Text style={styles.plus}>
          +{formatAmount(item.toAmount)}{' '}
          {item.toCurrency}
        </Text>
      </View>

      {item.appliedRate != null ? (
        <Text style={styles.rate}>
          Zastosowany kurs:{' '}
          {Number(item.appliedRate)
            .toFixed(4)
            .replace('.', ',')} PLN
        </Text>
      ) : null}

    </View>
  );

  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        Historia transakcji
      </Text>

      <Text style={styles.subtitle}>
        Wszystkie operacje na Twoim koncie.
      </Text>

      <View style={styles.filters}>
        {FILTERS.map((item) => (
          <Pressable
            key={item.code}
            onPress={() => setFilter(item.code)}
            style={[
              styles.filterButton,
              filter === item.code &&
                styles.activeFilter,
            ]}
          >
            <Text style={[
              styles.filterText,
              filter === item.code &&
                styles.activeFilterText,
            ]}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {error ? (
        <View>
          <Text style={styles.error}>
            {error}
          </Text>

          <Pressable
            style={styles.retry}
            onPress={loadHistory}
          >
            <Text style={styles.retryText}>
              Spróbuj ponownie
            </Text>
          </Pressable>
        </View>

      ) : loading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={{ marginTop: 30 }}
        />

      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderTransaction}
          refreshing={loading}
          onRefresh={loadHistory}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.card}>
              <Text style={styles.empty}>
                Brak transakcji w tej kategorii.
              </Text>
            </View>
          }
        />
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 27,
    color: colors.text,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: 20,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  filterButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  activeFilter: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 12,
  },
  activeFilterText: {
    color: colors.white,
  },
  list: {
    paddingBottom: 30,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  type: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  id: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  date: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 6,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  minus: {
    color: colors.danger,
    fontSize: 17,
    fontWeight: '700',
  },
  plus: {
    color: colors.success,
    fontSize: 17,
    fontWeight: '700',
  },
  rate: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 10,
  },
  empty: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  retry: {
    paddingVertical: 16,
  },
  retryText: {
    color: colors.primary,
    fontWeight: '600',
  },
});
