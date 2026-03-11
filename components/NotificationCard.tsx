import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export const NotificationCard = ({ notif }: { notif: any }) => {
  return (
    <View style={styles.card}>
      <View style={styles.iconWrap}>
        <MaterialIcons name="notifications" size={20} color="#007AFF" />
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{notif.title}</Text>
        <Text style={styles.message}>{notif.message}</Text>
        <Text style={styles.date}>{new Date(notif.createdAt).toLocaleDateString('id-ID')}</Text>
      </View>
      {!notif.read && <View style={styles.dot} />}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: 'white', padding: 15, borderRadius: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center', elevation: 1 },
  iconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#E3F2FD', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  content: { flex: 1 },
  title: { fontWeight: 'bold', fontSize: 14, color: '#333' },
  message: { fontSize: 12, color: '#666', marginTop: 2 },
  date: { fontSize: 10, color: '#999', marginTop: 5 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF3B30', marginLeft: 10 }
});
