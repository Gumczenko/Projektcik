import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors } from '../../theme/colors';

import client from '../../api/client';

export default function RatesScreen({ navigation }) {
  const [message, setMessage] = useState(
    'Jeszcze nie sprawdzono połączenia.'
  );

  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);

  const checkBackend = async () => {
    setLoading(true);
    setConnected(false);

    try {
      const response = await client.get('/health');

      setMessage(response.data.message);
      setConnected(response.data.status === 'OK');

    } catch (error) {
      console.log('Błąd połączenia:', error.message);

      if (error.response) {
        setMessage(
          'Błąd HTTP: ' + error.response.status
        );
      } else {
        setMessage(
          'Nie można połączyć się z serwerem. ' +
          'Sprawdź, czy backend jest uruchomiony.'
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Kursy walut
      </Text>

      <Text style={styles.description}>
        Tutaj będą wyświetlane aktualne kursy
        kupna i sprzedaży walut z API NBP.
      </Text>

      <Pressable
        style={styles.historyButton}
        onPress={() => navigation.navigate('RateHistory')}
      >
        <Text style={styles.historyText}>
          Zobacz kursy archiwalne
        </Text>
      </Pressable>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Połączenie z serwerem
        </Text>

        <Text style={styles.description}>
          Sprawdź komunikację aplikacji
          z backendem Spring Boot.
        </Text>

        <Pressable
          style={[
            styles.button,
            loading && styles.buttonDisabled,
          ]}
          onPress={checkBackend}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            Sprawdź połączenie
          </Text>
        </Pressable>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={styles.result}
          />
        ) : (
          <Text
            style={[
              styles.result,
              connected && styles.success,
            ]}
          >
            {connected ? '✅ ' : ''}
            {message}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginTop: 20,
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 23,
    marginBottom: 18,
  },
  historyButton: {
    marginBottom: 20,
  },
  historyText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.surface,
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  result: {
    marginTop: 22,
    color: colors.textSecondary,
    textAlign: 'center',
    fontSize: 15,
  },
  success: {
    color: colors.success,
    fontWeight: '600',
  },
});
