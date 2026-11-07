import { StyleSheet, Text, View } from 'react-native';

export default function Placeholder({ title, description }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
      <Text style={styles.todo}></Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '600', marginBottom: 8 },
  description: { fontSize: 15, color: '#555', textAlign: 'center', marginBottom: 16 },
  todo: { fontSize: 13, color: '#999' },
});
