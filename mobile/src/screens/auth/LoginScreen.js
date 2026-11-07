import Placeholder from '../../components/Placeholder';

export default function LoginScreen({ navigation }) {
  return (
    <Placeholder
      title="Logowanie"
      description="Zaloguj się do swojego konta, aby korzystać z kantoru."
      actionLabel="Utwórz konto"
      onAction={() => navigation.navigate('Register')}
    />
  );
}
