import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import useAuthStore from '../../store/authStore';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function RiwayatScreen() {
  const { user } = useAuthStore();
  const router = useRouter();
  const history = useQuery(api.loans.getHistory, { userId: user?._id });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Riwayat Peminjaman</Text>
        <Text style={styles.subtitle}>Daftar buku yang pernah Anda pinjam</Text>
      </View>

      {history === undefined ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => router.push(`/book/${item.bookId}`)}>
              <View style={styles.iconWrap}>
                <MaterialIcons name="local-library" size={24} color="#007AFF" />
              </View>
              <View style={styles.info}>
                <Text style={styles.title} numberOfLines={1}>{item.book.title}</Text>
                <Text style={styles.dateLabel}>Pinjam: <Text style={styles.dateValue}>{new Date(item.loanDate).toLocaleDateString('id-ID')}</Text></Text>
                <Text style={styles.dateLabel}>Jatuh Tempo: <Text style={styles.dateValue}>{new Date(item.dueDate).toLocaleDateString('id-ID')}</Text></Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: item.status === 'dipinjam' ? '#f39c12' : (item.status === 'terlambat' ? '#dc3545' : '#28a745') }]}>
                <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Belum ada riwayat</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { backgroundColor: '#007AFF', padding: 25, paddingTop: 60, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  headerTitle: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  subtitle: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 4 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 20, paddingBottom: 100 },
  card: { backgroundColor: 'white', padding: 18, borderRadius: 20, marginBottom: 15, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  iconWrap: { width: 50, height: 50, borderRadius: 15, backgroundColor: '#E3F2FD', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  dateLabel: { fontSize: 11, color: '#888', marginTop: 2 },
  dateValue: { fontWeight: 'bold', color: '#555' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  statusText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  empty: { marginTop: 50, alignItems: 'center' },
  emptyText: { color: '#999', fontSize: 16 }
});
