import Placeholder from '../../components/Placeholder';

export default function RatesScreen({ navigation }) {
  return (
    <Placeholder
      title="Kursy walut"
      description="Tutaj będą wyświetlane aktualne kursy kupna i sprzedaży walut z API NBP."
      actionLabel="Kursy archiwalne"
      onAction={() => navigation.navigate('RateHistory')}
    />
  );
}
