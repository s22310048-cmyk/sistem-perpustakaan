import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import useAuthStore from '../../store/authStore';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';

const CATEGORY_COLORS: Record<string, string> = {
  'Informatika': '#007AFF', 'Matematika': '#6f42c1', 'Teknik': '#fd7e14',
  'Manajemen': '#28a745', 'Bahasa': '#17a2b8', 'Hukum': '#6c757d',
  'Kesehatan': '#dc3545', 'Pendidikan': '#e83e8c', 'Buku Khusus': '#343a40',
};

export default function BookDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const isMahasiswa = user?.role === 'mahasiswa';

  const book = useQuery(api.books.getById, { bookId: id as Id<"books"> });
  const borrowMutation = useMutation(api.loans.borrowBook);

  if (book === undefined) {
    return <View style={styles.loading}><ActivityIndicator size="large" color="#007AFF" /></View>;
  }
  if (book === null) {
    return <View style={styles.loading}><Text>Buku tidak ditemukan</Text></View>;
  }

  const color = CATEGORY_COLORS[book.category] || '#007AFF';
  const isAvail = book.available > 0;
  const durationDays = book.category === 'Buku Khusus' ? 3 : 7;

  const handleBorrow = async () => {
    Alert.alert(
      "Konfirmasi Peminjaman",
      `Pinjam "${book.title}"?\nDurasi: ${durationDays} hari\nWajib kembali sebelum: ${new Date(Date.now() + durationDays * 86400000).toLocaleDateString('id-ID')}`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Ya, Pinjam", onPress: async () => {
            try {
              await borrowMutation({ userId: user?.id_user, bookId: id as Id<"books"> });
              Alert.alert("✅ Berhasil!", `Buku "${book.title}" berhasil dipinjam. Selamat membaca!`, [
                { text: "OK", onPress: () => router.back() }
              ]);
            } catch (e: any) {
              Alert.alert("❌ Gagal", e.message);
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Book Cover Hero */}
      <View style={[styles.hero, { backgroundColor: color }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="white" />
        </TouchableOpacity>
        <View style={styles.coverWrap}>
          <View style={styles.coverInner}>
            <MaterialIcons name="menu-book" size={70} color={color} />
          </View>
          <View style={[styles.availPill, { backgroundColor: isAvail ? '#28a745' : '#dc3545' }]}>
            <Text style={styles.availPillText}>
              {isAvail ? `✅ ${book.available} Tersedia` : '❌ Stok Habis'}
            </Text>
          </View>
        </View>
      </View>

      {/* Book Info */}
      <View style={styles.infoSection}>
        <View style={[styles.categoryBadge, { backgroundColor: color + '15' }]}>
          <Text style={[styles.categoryText, { color }]}>{book.category}</Text>
        </View>
        <Text style={styles.title}>{book.title}</Text>
        <Text style={styles.author}>{book.author}</Text>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatItem icon="calendar-today" label="Tahun" value={book.year.toString()} />
          <StatItem icon="location-on" label="Lokasi" value={book.location} />
          <StatItem icon="library-books" label="Total" value={`${book.total} buku`} />
          <StatItem icon="schedule" label="Durasi" value={`${durationDays} hari`} />
        </View>

        {/* Detail Card */}
        <View style={styles.detailCard}>
          <Text style={styles.detailTitle}>Informasi Lengkap</Text>
          <DetailRow label="Penerbit" value={book.publisher} />
          <DetailRow label="ISBN" value={book.isbn} />
          <DetailRow label="Kategori" value={book.category} />
          <DetailRow label="Lokasi Rak" value={book.location} />
          <DetailRow label="Total Koleksi" value={`${book.total} eksemplar`} />
          <DetailRow label="Tersedia" value={`${book.available} eksemplar`} />
          <DetailRow label="Status" value={isAvail ? 'Tersedia untuk dipinjam' : 'Stok habis'} valueColor={isAvail ? '#28a745' : '#dc3545'} />
        </View>

        {/* Borrowing Rules */}
        <View style={styles.rulesCard}>
          <View style={styles.rulesHeader}>
            <MaterialIcons name="info-outline" size={20} color="#f39c12" />
            <Text style={styles.rulesTitle}>Aturan Peminjaman</Text>
          </View>
          <Text style={styles.ruleItem}>• Maksimal 1 buku aktif per mahasiswa</Text>
          <Text style={styles.ruleItem}>• Durasi peminjaman: <Text style={styles.ruleBold}>{durationDays} hari</Text></Text>
          <Text style={styles.ruleItem}>• Denda keterlambatan: <Text style={[styles.ruleBold, { color: '#dc3545' }]}>Rp 20.000 / hari</Text></Text>
          <Text style={styles.ruleItem}>• Mendapat <Text style={styles.ruleBold}>+10 poin</Text> jika dikembalikan tepat waktu</Text>
        </View>

        {/* Action Buttons */}
        {isMahasiswa && (
          isAvail ? (
            <TouchableOpacity style={[styles.borrowBtn, { backgroundColor: color }]} onPress={handleBorrow}>
              <MaterialIcons name="book" size={22} color="white" />
              <Text style={styles.borrowBtnText}>PINJAM BUKU INI</Text>
            </TouchableOpacity>
          ) : (
            <View style={[styles.borrowBtn, { backgroundColor: '#ccc' }]}>
              <MaterialIcons name="block" size={22} color="white" />
              <Text style={styles.borrowBtnText}>STOK SEDANG HABIS</Text>
            </View>
          )
        )}
        <View style={{ height: 40 }} />
      </View>
    </ScrollView>
  );
}

function StatItem({ icon, label, value }: any) {
  return (
    <View style={styles.statItem}>
      <MaterialIcons name={icon} size={20} color="#007AFF" />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function DetailRow({ label, value, valueColor }: any) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, valueColor && { color: valueColor }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F3F7' },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  hero: { height: 260, alignItems: 'center', justifyContent: 'center' },
  backBtn: { position: 'absolute', top: 50, left: 16, width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.2)', justifyContent: 'center', alignItems: 'center' },
  coverWrap: { alignItems: 'center' },
  coverInner: { width: 120, height: 150, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.9)', justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 15 },
  availPill: { marginTop: 14, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20 },
  availPillText: { color: 'white', fontWeight: 'bold', fontSize: 13 },
  infoSection: { backgroundColor: '#F2F3F7', padding: 20, marginTop: -20, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  categoryBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10, alignSelf: 'flex-start', marginBottom: 10 },
  categoryText: { fontWeight: '700', fontSize: 12 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1a1a2e', lineHeight: 30 },
  author: { fontSize: 15, color: '#666', marginTop: 6 },
  statsRow: { flexDirection: 'row', marginTop: 20, backgroundColor: 'white', borderRadius: 18, padding: 16, justifyContent: 'space-around', elevation: 2 },
  statItem: { alignItems: 'center', gap: 4 },
  statValue: { fontSize: 13, fontWeight: 'bold', color: '#1a1a2e', marginTop: 4 },
  statLabel: { fontSize: 10, color: '#999' },
  detailCard: { backgroundColor: 'white', borderRadius: 18, padding: 18, marginTop: 16, elevation: 2 },
  detailTitle: { fontSize: 16, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 14 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
  detailLabel: { fontSize: 13, color: '#888' },
  detailValue: { fontSize: 13, fontWeight: '600', color: '#333', flex: 1, textAlign: 'right' },
  rulesCard: { backgroundColor: '#FEF9E7', borderRadius: 18, padding: 18, marginTop: 14, borderWidth: 1, borderColor: '#FCE4A3' },
  rulesHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  rulesTitle: { fontSize: 15, fontWeight: 'bold', color: '#856404' },
  ruleItem: { fontSize: 13, color: '#666', marginBottom: 6, lineHeight: 20 },
  ruleBold: { fontWeight: 'bold', color: '#333' },
  borrowBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 18, borderRadius: 18, marginTop: 20, elevation: 4, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8 },
  borrowBtnText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});
