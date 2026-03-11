import { MaterialIcons } from '@expo/vector-icons';
import { useQuery } from "convex/react";
import { useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { api } from "../../convex/_generated/api";
import useAuthStore from '../../store/authStore';

export default function HomeDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();
  const role = user?.role;
  const isMahasiswa = role === 'mahasiswa';

  if (isMahasiswa) return <MahasiswaDashboard user={user} router={router} />;
  return <StaffDashboard user={user} role={role} router={router} />;
}

// ─── DASHBOARD MAHASISWA ─────────────────────────────────────────
function MahasiswaDashboard({ user, router }: any) {
  const activeLoans = useQuery(api.loans.getActiveLoans, { userId: user?.id_user });
  const points = useQuery(api.points.getStudentPoints, { userId: user?.id_user });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>Selamat datang di Perpustakaan 👋</Text>
            <Text style={styles.userName}>{user?.nama || user?.username}</Text>
            <Text style={styles.userRole}>Mahasiswa</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(user?.nama?.[0] || 'M').toUpperCase()}</Text>
          </View>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <StatBox icon="book" label="Dipinjam" value={activeLoans?.length ?? '-'} color="#007AFF" />
        <StatBox icon="star" label="Total Poin" value={points?.total ?? '-'} color="#f39c12" />
      </View>

      {/* Quick Menu */}
      <Text style={styles.sectionTitle}>Akses Cepat</Text>
      <View style={styles.quickGrid}>
        <QuickBtn icon="search" label="Cari Buku" color="#007AFF" onPress={() => router.push('/(tabs)/katalog')} />
        <QuickBtn icon="history" label="Riwayat" color="#28a745" onPress={() => router.push('/(tabs)/riwayat')} />
        <QuickBtn icon="star" label="Poin Saya" color="#f39c12" onPress={() => router.push('/(tabs)/fitur')} />
        <QuickBtn icon="notifications" label="Notifikasi" color="#6f42c1" onPress={() => {}} />
      </View>

      {/* Buku Aktif */}
      <Text style={styles.sectionTitle}>Buku yang Dipinjam</Text>
      {activeLoans === undefined ? <ActivityIndicator color="#007AFF" /> :
        activeLoans.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Tidak ada buku yang dipinjam saat ini</Text>
          </View>
        ) : (
          activeLoans.map((loan: any) => (
            <LoanCard key={loan._id} loan={loan} router={router} />
          ))
        )
      }
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

// ─── DASHBOARD STAFF / ADMIN ─────────────────────────────────────
function StaffDashboard({ user, role, router }: any) {
  const stats = useQuery(api.loans.getReportStats, {});
  const allActive = useQuery(api.loans.getAllActiveLoans, {});

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: '#2c3e50' }]}>
        <Text style={styles.greeting}>Panel Petugas Perpustakaan</Text>
        <Text style={styles.userName}>{user?.nama || user?.username}</Text>
        <Text style={styles.userRole}>{role?.replace('_', ' ').toUpperCase()}</Text>
      </View>

      {/* Stats Grid */}
      {stats && (
        <View style={styles.statsGrid}>
          <StatBox icon="library-books" label="Total Buku" value={stats.totalBooks} color="#007AFF" />
          <StatBox icon="people" label="Total Users" value={stats.totalUsers} color="#28a745" />
          <StatBox icon="book" label="Dipinjam" value={stats.activeLoans} color="#f39c12" />
          <StatBox icon="warning" label="Terlambat" value={stats.lateLoans} color="#dc3545" />
        </View>
      )}

      {/* Action Buttons */}
      <Text style={styles.sectionTitle}>Menu Petugas</Text>
      <View style={styles.actionGrid}>
        <ActionCard icon="add-circle" label="Pinjamkan" subtitle="Rekam peminjaman buku" color="#007AFF"
          onPress={() => router.push('/staff/borrow')} />
        <ActionCard icon="assignment-return" label="Kembalikan" subtitle="Proses pengembalian" color="#28a745"
          onPress={() => router.push('/staff/return')} />
        <ActionCard icon="qr-code-scanner" label="Scan Pengunjung" subtitle="Rekam kedatangan" color="#6f42c1"
          onPress={() => router.push('/staff/scan')} />
        <ActionCard icon="library-books" label="Kelola Buku" subtitle="Tambah/edit koleksi" color="#f39c12"
          onPress={() => router.push('/admin/books')} />
      </View>

      {/* Peminjaman Aktif */}
      <Text style={styles.sectionTitle}>Peminjaman Aktif ({allActive?.length ?? 0})</Text>
      {allActive?.slice(0, 5).map((loan: any) => (
        <View key={loan._id} style={styles.staffLoanCard}>
          <View style={styles.staffLoanInfo}>
            <Text style={styles.staffLoanTitle}>{loan.book?.title}</Text>
            <Text style={styles.staffLoanUser}>{loan.user?.name}</Text>
            <Text style={styles.staffLoanDate}>
              Kembali: {new Date(loan.dueDate).toLocaleDateString('id-ID')}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: new Date(loan.dueDate) < new Date() ? '#dc3545' : '#28a745' }]}>
            <Text style={styles.badgeText}>{new Date(loan.dueDate) < new Date() ? 'TERLAMBAT' : 'AKTIF'}</Text>
          </View>
        </View>
      ))}
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

// ─── HELPER COMPONENTS ──────────────────────────────────────────

function StatBox({ icon, label, value, color }: any) {
  return (
    <View style={[styles.statBox]}>
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <MaterialIcons name={icon} size={22} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function QuickBtn({ icon, label, color, onPress }: any) {
  return (
    <TouchableOpacity style={styles.quickBtn} onPress={onPress}>
      <View style={[styles.quickIcon, { backgroundColor: color + '15' }]}>
        <MaterialIcons name={icon} size={26} color={color} />
      </View>
      <Text style={styles.quickLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function ActionCard({ icon, label, subtitle, color, onPress }: any) {
  return (
    <TouchableOpacity style={styles.actionCard} onPress={onPress}>
      <MaterialIcons name={icon} size={30} color={color} />
      <Text style={styles.actionLabel}>{label}</Text>
      <Text style={styles.actionSub}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

function LoanCard({ loan, router }: any) {
  const now = new Date();
  const due = new Date(loan.dueDate);
  const isLate = now > due;
  const daysLeft = loan.daysLeft;

  return (
    <TouchableOpacity style={styles.loanCard} onPress={() => router.push(`/book/${loan.bookId}`)}>
      <View style={styles.loanInfo}>
        <Text style={styles.loanTitle} numberOfLines={1}>{loan.book?.title}</Text>
        <Text style={styles.loanAuthor}>{loan.book?.author}</Text>
        <Text style={styles.loanDate}>
          Jatuh tempo: {due.toLocaleDateString('id-ID')}
        </Text>
      </View>
      <View style={[styles.badge, { backgroundColor: isLate ? '#dc3545' : daysLeft <= 2 ? '#f39c12' : '#28a745' }]}>
        <Text style={styles.badgeText}>
          {isLate ? '⚠️ LAMBAT' : `${daysLeft} hari`}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F3F7' },
  header: { backgroundColor: '#007AFF', paddingTop: 60, paddingBottom: 30, paddingHorizontal: 24 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  userName: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginTop: 4 },
  userRole: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'white' },
  avatarText: { color: 'white', fontSize: 22, fontWeight: 'bold' },
  statsRow: { flexDirection: 'row', margin: 16, marginTop: -20, gap: 12 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', margin: 10, marginTop: -20, justifyContent: 'center' },
  statBox: { backgroundColor: 'white', flex: 1, minWidth: '43%', margin: 6, padding: 16, borderRadius: 20, elevation: 3, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8 },
  statIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#1a1a2e' },
  statLabel: { fontSize: 12, color: '#999', marginTop: 2 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#1a1a2e', marginHorizontal: 20, marginTop: 20, marginBottom: 12 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, gap: 12, justifyContent: 'center' },
  quickBtn: { alignItems: 'center', width: 75 },
  quickIcon: { width: 56, height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  quickLabel: { fontSize: 11, color: '#444', textAlign: 'center', fontWeight: '600' },
  loanCard: { backgroundColor: 'white', marginHorizontal: 20, marginBottom: 10, padding: 16, borderRadius: 16, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  loanInfo: { flex: 1 },
  loanTitle: { fontSize: 15, fontWeight: 'bold', color: '#1a1a2e' },
  loanAuthor: { fontSize: 12, color: '#888', marginTop: 2 },
  loanDate: { fontSize: 11, color: '#666', marginTop: 6 },
  emptyCard: { backgroundColor: '#f7f7f7', marginHorizontal: 20, padding: 30, borderRadius: 16, alignItems: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#ddd' },
  emptyText: { color: '#999', fontSize: 14 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, gap: 12, justifyContent: 'center' },
  actionCard: { backgroundColor: 'white', width: '44%', padding: 18, borderRadius: 20, elevation: 2, marginBottom: 4 },
  actionLabel: { fontSize: 15, fontWeight: 'bold', color: '#1a1a2e', marginTop: 10 },
  actionSub: { fontSize: 11, color: '#999', marginTop: 4 },
  staffLoanCard: { backgroundColor: 'white', marginHorizontal: 20, marginBottom: 10, padding: 14, borderRadius: 14, flexDirection: 'row', alignItems: 'center', elevation: 1 },
  staffLoanInfo: { flex: 1 },
  staffLoanTitle: { fontWeight: 'bold', fontSize: 14, color: '#333' },
  staffLoanUser: { fontSize: 12, color: '#007AFF', marginTop: 2 },
  staffLoanDate: { fontSize: 11, color: '#888', marginTop: 4 },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  badgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
});
