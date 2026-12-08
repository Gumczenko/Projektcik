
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

const formatRate = (value) => {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return '—';
  }

  return number.toFixed(4).replace('.', ',');
};

export default function RatesScreen({ navigation }) {

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRates = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await client.get('/rates');
      setData(response.data);

    } catch (err) {
      setData(null);

      if (err.response?.status === 502) {
        setError(
          'Serwer nie może teraz pobrać danych z NBP.'
        );
      } else {
        setError(
          'Nie udało się pobrać kursów. ' +
          'Sprawdź połączenie z backendem.'
        );
      }

    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadRates();
    }, [loadRates])
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>
        Kursy walut
      </Text>

      <Text style={styles.subtitle}>
        Aktualne kursy kupna i sprzedaży NBP.
      </Text>

      <Pressable
        style={styles.refreshButton}
        disabled={loading}
        onPress={loadRates}
      >
        <Text style={styles.refreshText}>
          {loading ? 'Pobieranie...' : '↻ Odśwież kursy'}
        </Text>
      </Pressable>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={styles.loading}
        />
      ) : error ? (
        <View style={styles.errorCard}>
          <Text style={styles.error}>
            {error}
          </Text>
        </View>
      ) : data ? (
        <>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>
              Data publikacji NBP
            </Text>

            <Text style={styles.infoValue}>
              {data.effectiveDate}
            </Text>

            <Text style={styles.infoSmall}>
              Tabela C: {data.tableNumber}
            </Text>
          </View>

          {data.rates.map((item) => (
            <View
              key={item.code}
              style={styles.currencyCard}
            >
              <View style={styles.cardHeader}>
                <View style={styles.nameBlock}>
                  <Text style={styles.currencyCode}>
                    {item.code}
                  </Text>

                  <Text style={styles.currencyName}>
                    {item.currency}
                  </Text>
                </View>

                <Pressable
                  onPress={() =>
                    navigation.navigate('RateHistory', {
                      currency: item.code,
                    })
                  }
                >
                  <Text style={styles.historyLink}>
                    Historia ›
                  </Text>
                </Pressable>
              </View>

              <View style={styles.rateRow}>
                <View style={styles.rateColumn}>
                  <Text style={styles.rateLabel}>
                    Sprzedajesz
                  </Text>

                  <Text style={styles.rateValue}>
                    {formatRate(item.bid)} zł
                  </Text>

                  <Text style={styles.rateHint}>
                    Kurs kupna NBP
                  </Text>
                </View>

                <View style={styles.rateColumn}>
                  <Text style={styles.rateLabel}>
                    Kupujesz
                  </Text>

                  <Text style={styles.rateValue}>
                    {formatRate(item.ask)} zł
                  </Text>

                  <Text style={styles.rateHint}>
                    Kurs sprzedaży NBP
                  </Text>
                </View>
              </View>
            </View>
          ))}

          <Text style={styles.notice}>
            Kursy dotyczą 1 jednostki waluty obcej
            i są wyrażone w PLN. Źródło: NBP,
            tabela C.
          </Text>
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
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 15,
    marginBottom: 18,
  },
  refreshButton: {
    backgroundColor: colors.surface,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    marginBottom: 20,
  },
  refreshText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  loading: {
    marginTop: 40,
  },
  errorCard: {
    padding: 20,
    backgroundColor: colors.surface,
    borderRadius: 14,
  },
  error: {
    color: colors.danger,
    fontSize: 15,
    lineHeight: 22,
  },
  infoCard: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  infoLabel: {
    color: colors.white,
    opacity: 0.85,
    fontSize: 13,
  },
  infoValue: {
    color: colors.white,
    fontSize: 22,
    fontWeight: '700',
    marginTop: 6,
  },
  infoSmall: {
    color: colors.white,
    marginTop: 8,
    fontSize: 12,
    opacity: 0.85,
  },
  currencyCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  nameBlock: {
    flex: 1,
  },
  currencyCode: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  currencyName: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 4,
  },
  historyLink: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  rateRow: {
    flexDirection: 'row',
    gap: 12,
  },
  rateColumn: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 12,
    borderRadius: 10,
  },
  rateLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    marginBottom: 8,
  },
  rateValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  rateHint: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 7,
  },
  notice: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
  },
});
