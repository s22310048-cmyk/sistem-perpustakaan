import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import useAuthStore from '../../store/authStore';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();

  return (
    <View style={styles.container}>
      <View style={styles.avatarPlaceholder}>
        <Text style={styles.avatarText}>{user?.username?.[0]?.toUpperCase()}</Text>
      </View>
      
      <Text style={styles.name}>{user?.nama || user?.username}</Text>
      <Text style={styles.roleBadge}>{user?.role?.toUpperCase()}</Text>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>Keluar / Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', alignItems: 'center', padding: 20 },
  avatarPlaceholder: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#007AFF', justifyContent: 'center', alignItems: 'center', marginTop: 40, marginBottom: 20 },
  avatarText: { color: 'white', fontSize: 40, fontWeight: 'bold' },
  name: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  roleBadge: { backgroundColor: '#e9ecef', color: '#666', paddingHorizontal: 15, paddingVertical: 5, borderRadius: 20, overflow: 'hidden', fontWeight: 'bold' },
  logoutBtn: { backgroundColor: '#ff3b30', padding: 15, borderRadius: 8, marginTop: 50, width: '100%', alignItems: 'center' },
  logoutText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});
