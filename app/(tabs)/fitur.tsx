import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import useAuthStore from '../../store/authStore';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function FiturScreen() {
  const { user } = useAuthStore();
  const role = user?.role;
  const router = useRouter();

  if (role === 'mahasiswa') return <PoinScreen user={user} />;
  if (role === 'administrasi' || role === 'kepala_perpus') return <LaporanScreen />;
  return <ScanScreen user={user} router={router} />;
}

// ─── POIN MAHASISWA ──────────────────────────────────────────────
function PoinScreen({ user }: any) {
  const pointsData = useQuery(api.points.getStudentPoints, { userId: user?.id_user });

  const rewards = [
    { id: 1, label: 'Perpanjang Pinjam +3 Hari', cost: 20, icon: 'schedule' },
    { id: 2, label: 'Dispensasi Denda 1x', cost: 50, icon: 'money-off' },
    { id: 3, label: 'Prioritas Antrean Buku', cost: 30, icon: 'star' },
    { id: 4, label: 'Sertifikat Pembaca Aktif', cost: 100, icon: 'card-membership' },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Poin Membaca Saya</Text>
        <View style={styles.pointBadge}>
          <MaterialIcons name="star" size={30} color="#f39c12" />
          <Text style={styles.pointValue}>{pointsData?.total ?? 0}</Text>
          <Text style={styles.pointLabel}>TOTAL POIN</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Tebus Poin</Text>
      {rewards.map(r => (
        <View key={r.id} style={styles.rewardCard}>
          <View style={styles.rewardIcon}>
            <MaterialIcons name={r.icon as any} size={24} color="#f39c12" />
          </View>
          <View style={styles.rewardInfo}>
            <Text style={styles.rewardLabel}>{r.label}</Text>
            <Text style={styles.rewardCost}>{r.cost} Poin</Text>
          </View>
          <TouchableOpacity
            style={[styles.redeemBtn, { backgroundColor: (pointsData?.total ?? 0) >= r.cost ? '#f39c12' : '#eee' }]}
            disabled={(pointsData?.total ?? 0) < r.cost}
          >
            <Text style={[styles.redeemText, { color: (pointsData?.total ?? 0) >= r.cost ? 'white' : '#ccc' }]}>Tebus</Text>
          </TouchableOpacity>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Riwayat Poin</Text>
      {pointsData?.history?.slice(0, 10).map((entry: any, i: number) => (
        <View key={i} style={styles.historyRow}>
          <View style={[styles.historyDot, { backgroundColor: entry.points > 0 ? '#28a745' : '#dc3545' }]} />
          <View style={styles.historyInfo}>
            <Text style={styles.historyBook}>{entry.book?.title || entry.review}</Text>
            <Text style={styles.historyDate}>{new Date(entry.createdAt).toLocaleDateString('id-ID')}</Text>
          </View>
          <Text style={[styles.historyPts, { color: entry.points > 0 ? '#28a745' : '#dc3545' }]}>
            {entry.points > 0 ? '+' : ''}{entry.points} pts
          </Text>
        </View>
      ))}
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

// ─── LAPORAN ADMIN ───────────────────────────────────────────────
function LaporanScreen() {
  const stats = useQuery(api.loans.getReportStats, {});

  if (!stats) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#007AFF" />;

  return (
    <ScrollView style={styles.container}>
      <View style={[styles.header, { backgroundColor: '#2c3e50' }]}>
        <Text style={styles.headerTitle}>Laporan Perpustakaan</Text>
        <Text style={styles.headerSub}>Data real-time sistem</Text>
      </View>

      <View style={styles.statsGrid}>
        <ReportCard label="Total Buku" value={stats.totalBooks} icon="library-books" color="#007AFF" />
        <ReportCard label="Total User" value={stats.totalUsers} icon="people" color="#6f42c1" />
        <ReportCard label="Peminjaman Aktif" value={stats.activeLoans} icon="book" color="#28a745" />
        <ReportCard label="Terlambat" value={stats.lateLoans} icon="warning" color="#dc3545" />
        <ReportCard label="Total Kunjungan" value={stats.totalVisits} icon="location-on" color="#17a2b8" />
        <ReportCard label="Denda Belum Bayar" value={stats.unpaidFines} icon="money-off" color="#f39c12" />
      </View>

      <View style={styles.fineBox}>
        <Text style={styles.fineLabel}>Total Denda Belum Terbayar</Text>
        <Text style={styles.fineValue}>Rp {stats.totalFineAmount.toLocaleString('id-ID')}</Text>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

// ─── SCAN PENGUNJUNG (STAFF/TEKNISI) ─────────────────────────────
function ScanScreen({ user, router }: any) {
  const todayVisits = useQuery(api.visits.getTodayVisits, {});

  return (
    <ScrollView style={styles.container}>
      <View style={[styles.header, { backgroundColor: '#6f42c1' }]}>
        <Text style={styles.headerTitle}>Scan Pengunjung</Text>
        <Text style={styles.headerSub}>Kedatangan hari ini: {todayVisits?.length ?? 0} orang</Text>
      </View>

      <TouchableOpacity style={styles.scanBtn} onPress={() => router.push('/staff/scan')}>
        <MaterialIcons name="qr-code-scanner" size={40} color="white" />
        <Text style={styles.scanBtnText}>Mulai Scan / Rekam Kunjungan</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Kunjungan Hari Ini</Text>
      {todayVisits?.map((v: any, i: number) => (
        <View key={i} style={styles.visitCard}>
          <View style={styles.visitAvatar}>
            <Text style={styles.visitAvatarText}>{v.mhs?.nama?.[0] || '?'}</Text>
          </View>
          <View style={styles.visitInfo}>
            <Text style={styles.visitName}>{v.mhs?.nama}</Text>
            <Text style={styles.visitNim}>{v.mhs?.nim} • {v.mhs?.fakultas}</Text>
            <Text style={styles.visitTime}>{new Date(v.visitTime).toLocaleTimeString('id-ID')} — {v.purpose}</Text>
          </View>
        </View>
      ))}
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

// ─── HELPER COMPONENTS ──────────────────────────────────────────
function ReportCard({ label, value, icon, color }: any) {
  return (
    <View style={styles.reportCard}>
      <MaterialIcons name={icon} size={28} color={color} />
      <Text style={styles.reportValue}>{value}</Text>
      <Text style={styles.reportLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F3F7' },
  header: { backgroundColor: '#007AFF', paddingTop: 60, paddingBottom: 30, paddingHorizontal: 24 },
  headerTitle: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
  pointBadge: { backgroundColor: 'rgba(255,255,255,0.15)', marginTop: 20, padding: 20, borderRadius: 20, alignItems: 'center' },
  pointValue: { color: 'white', fontSize: 48, fontWeight: 'bold' },
  pointLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 2 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#1a1a2e', marginHorizontal: 20, marginTop: 20, marginBottom: 12 },
  rewardCard: { backgroundColor: 'white', marginHorizontal: 20, marginBottom: 10, padding: 15, borderRadius: 16, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  rewardIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#FFF3CD', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  rewardInfo: { flex: 1 },
  rewardLabel: { fontWeight: 'bold', fontSize: 14, color: '#333' },
  rewardCost: { color: '#888', fontSize: 12, marginTop: 2 },
  redeemBtn: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10 },
  redeemText: { fontWeight: 'bold', fontSize: 12 },
  historyRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f1f1f1' },
  historyDot: { width: 10, height: 10, borderRadius: 5, marginRight: 14 },
  historyInfo: { flex: 1 },
  historyBook: { fontSize: 13, fontWeight: '600', color: '#333' },
  historyDate: { fontSize: 11, color: '#999', marginTop: 2 },
  historyPts: { fontWeight: 'bold', fontSize: 14 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 10, marginTop: -20, justifyContent: 'center' },
  reportCard: { backgroundColor: 'white', width: '43%', margin: 8, padding: 18, borderRadius: 18, elevation: 3, alignItems: 'center' },
  reportValue: { fontSize: 26, fontWeight: 'bold', color: '#1a1a2e', marginTop: 8 },
  reportLabel: { fontSize: 12, color: '#888', marginTop: 4, textAlign: 'center' },
  fineBox: { backgroundColor: '#FFF3CD', marginHorizontal: 20, padding: 20, borderRadius: 16, marginTop: 10, borderWidth: 1, borderColor: '#ffc107' },
  fineLabel: { color: '#856404', fontWeight: '600', fontSize: 14 },
  fineValue: { color: '#1a1a2e', fontWeight: 'bold', fontSize: 22, marginTop: 6 },
  scanBtn: { backgroundColor: '#6f42c1', marginHorizontal: 20, marginTop: 20, padding: 25, borderRadius: 20, alignItems: 'center', elevation: 4, flexDirection: 'row', gap: 15 },
  scanBtnText: { color: 'white', fontSize: 16, fontWeight: 'bold', flex: 1 },
  visitCard: { backgroundColor: 'white', marginHorizontal: 20, marginBottom: 10, padding: 14, borderRadius: 16, flexDirection: 'row', alignItems: 'center', elevation: 1 },
  visitAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#6f42c1', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  visitAvatarText: { color: 'white', fontWeight: 'bold', fontSize: 18 },
  visitInfo: { flex: 1 },
  visitName: { fontWeight: 'bold', fontSize: 14, color: '#333' },
  visitNim: { fontSize: 12, color: '#888', marginTop: 2 },
  visitTime: { fontSize: 11, color: '#007AFF', marginTop: 4 },
});
