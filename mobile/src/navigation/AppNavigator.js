import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  View,
} from 'react-native';

import { colors } from '../theme/colors';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { useAuth } from '../context/AuthContext';

import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

import RatesScreen from '../screens/rates/RatesScreen';
import RateHistoryScreen from '../screens/rates/RateHistoryScreen';

import WalletScreen from '../screens/wallet/WalletScreen';
import TopUpScreen from '../screens/wallet/TopUpScreen';

import ExchangeScreen from '../screens/exchange/ExchangeScreen';
import ExchangeSummaryScreen from '../screens/exchange/ExchangeSummaryScreen';


import HistoryScreen from '../screens/history/HistoryScreen';


const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function GuestTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen
        name="Rates"
        component={RatesScreen}
        options={{ title: 'Kursy' }}
      />
      <Tab.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: 'Zaloguj' }}
      />
    </Tab.Navigator>
  );
}

function UserTabs() {

  const { signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      Alert.alert(
        'Błąd',
        'Nie udało się wylogować.'
      );
    }
  };

  return (
    <Tab.Navigator
      screenOptions={{
        headerRight: () => (
          <Pressable
            onPress={handleLogout}
            style={{ marginRight: 16 }}
          >
            <Text
              style={{
                color: colors.primary,
                fontWeight: '700',
              }}
            >
              Wyloguj
            </Text>
          </Pressable>
        ),
      }}
    >
      <Tab.Screen
        name="Rates"
        component={RatesScreen}
        options={{ title: 'Kursy' }}
      />

      <Tab.Screen
        name="Wallet"
        component={WalletScreen}
        options={{ title: 'Portfel' }}
      />

      <Tab.Screen
        name="Exchange"
        component={ExchangeScreen}
        options={{ title: 'Wymiana' }}
      />

      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{ title: 'Historia' }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {

  const { isLoggedIn, loading } = useAuth();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>

        {isLoggedIn ? (
          <>
            <Stack.Screen
              name="Main"
              component={UserTabs}
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="TopUp"
              component={TopUpScreen}
              options={{ title: 'Zasilenie konta' }}
            />

            <Stack.Screen
              name="ExchangeSummary"
              component={ExchangeSummaryScreen}
              options={{ title: 'Podsumowanie' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Guest"
              component={GuestTabs}
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: 'Rejestracja' }}
            />
          </>
        )}

        <Stack.Screen
          name="RateHistory"
          component={RateHistoryScreen}
          options={{ title: 'Kursy archiwalne' }}
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}
