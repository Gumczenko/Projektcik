
import { useCallback, useState } from 'react';

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import client from '../../api/client';
import { colors } from '../../theme/colors';

const symbols = {
  PLN: 'zł',
  EUR: '€',
  USD: '$',
  GBP: '£',
  CHF: 'CHF',
};

const formatAmount = (value) => {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return '—';
  }

  return number.toFixed(2).replace('.', ',');
};

export default function WalletScreen({ navigation }) {

  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadWallet = async () => {
        setLoading(true);
        setError('');

        try {
          const response = await client.get('/wallet');

          if (active) {
            setBalances(response.data);
          }

        } catch (err) {
          if (active) {
            setError(
              err.response?.status === 401
                ? 'Sesja wygasła. Zaloguj się ponownie.'
                : 'Nie udało się pobrać sald z serwera.'
            );
          }

        } finally {
          if (active) {
            setLoading(false);
          }
        }
      };

      loadWallet();

      return () => {
        active = false;
      };
    }, [])
  );

  const plnBalance =
    balances.find((item) => item.currency === 'PLN')
      ?.balance ?? 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>
        Mój portfel
      </Text>

      <Text style={styles.subtitle}>
        Twoje środki w poszczególnych walutach.
      </Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />
      ) : error ? (
        <View style={styles.card}>
          <Text style={styles.error}>
            {error}
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.mainCard}>
            <Text style={styles.mainLabel}>
              Dostępne środki PLN
            </Text>

            <Text style={styles.mainBalance}>
              {formatAmount(plnBalance)} zł
            </Text>

            <Pressable
              style={styles.topUpButton}
              onPress={() => navigation.navigate('TopUp')}
            >
              <Text style={styles.topUpText}>
                + Doładuj PLN
              </Text>
            </Pressable>
          </View>

          <Text style={styles.sectionTitle}>
            Pozostałe waluty
          </Text>

          {balances
            .filter((item) => item.currency !== 'PLN')
            .map((item) => (
              <View
                key={item.currency}
                style={styles.currencyCard}
              >
                <View>
                  <Text style={styles.currencyCode}>
                    {item.currency}
                  </Text>
                  <Text style={styles.currencyHint}>
                    Dostępne saldo
                  </Text>
                </View>

                <Text style={styles.currencyBalance}>
                  {formatAmount(item.balance)}{' '}
                  {symbols[item.currency]}
                </Text>
              </View>
            ))}
        </>
      )}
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
  mainCard: {
    backgroundColor: colors.primary,
    borderRadius: 18,
    padding: 24,
    marginBottom: 28,
  },
  mainLabel: {
    color: colors.white,
    opacity: 0.85,
    fontSize: 15,
  },
  mainBalance: {
    color: colors.white,
    fontSize: 34,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 22,
  },
  topUpButton: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  topUpText: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 14,
  },
  currencyCard: {
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  currencyCode: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  currencyHint: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  currencyBalance: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  error: {
    color: colors.danger,
    fontSize: 15,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 20,
  },
});
