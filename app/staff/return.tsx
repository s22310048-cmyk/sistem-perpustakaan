import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useState } from 'react';
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function StaffReturnScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const allLoans = useQuery(api.loans.getAllActiveLoans, {});
  const returnMutation = useMutation(api.loans.returnBook);

  const handleReturn = async (loan: any) => {
    const loanId = loan._id as Id<"loans">;
    Alert.alert(
      "Konfirmasi Pengembalian",
      `Kembalikan "${loan.book?.title}" dari ${loan.user?.name || loan.user?.username}?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Ya, Kembalikan",
          onPress: async () => {
            setLoading(loanId);
            try {
              const result = await returnMutation({ loanId });
              if (result.isLate) {
                Alert.alert(
                  "⚠️ Terlambat!",
                  `Terlambat ${result.daysDiff} hari.\nDenda: Rp ${result.fine.toLocaleString('id-ID')}\n\nDenda telah dicatat ke sistem.`
                );
              } else {
                Alert.alert("✅ Berhasil", "Buku berhasil dikembalikan. +10 poin diberikan!");
              }
            } catch (e: any) {
              Alert.alert("❌ Error", e.message);
            } finally {
              setLoading(null);
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pengembalian Buku</Text>
        <Text style={styles.headerSub}>{allLoans?.length ?? 0} peminjaman aktif</Text>
      </View>

      {allLoans === undefined ? (
        <ActivityIndicator style={{ flex: 1 }} size="large" color="#28a745" />
      ) : (
        <FlatList
          data={allLoans}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const now = new Date();
            const due = new Date(item.dueDate);
            const isLate = now > due;
            const daysDiff = isLate
              ? Math.ceil((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24))
              : Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
            const fine = isLate ? daysDiff * 20000 : 0;

            return (
              <View style={[styles.card, { borderLeftColor: isLate ? '#dc3545' : '#28a745', borderLeftWidth: 4 }]}>
                <View style={styles.cardInfo}>
                  <Text style={styles.bookTitle}>{item.book?.title}</Text>
                  <Text style={styles.userName}>{item.user?.name || item.user?.username}</Text>
                  <Text style={styles.dateText}>
                    Pinjam: {new Date(item.loanDate).toLocaleDateString('id-ID')}
                  </Text>
                  <Text style={[styles.dateText, { color: isLate ? '#dc3545' : '#28a745', fontWeight: 'bold' }]}>
                    {isLate
                      ? `⚠️ Terlambat ${daysDiff} hari — Denda: Rp${fine.toLocaleString('id-ID')}`
                      : `✅ Sisa ${daysDiff} hari (${due.toLocaleDateString('id-ID')})`}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.returnBtn, { backgroundColor: isLate ? '#dc3545' : '#28a745' }]}
                  onPress={() => handleReturn(item)}
                  disabled={loading === item._id}
                >
                  {loading === item._id
                    ? <ActivityIndicator color="white" size="small" />
                    : <>
                        <MaterialIcons name="assignment-return" size={20} color="white" />
                        <Text style={styles.returnText}>{isLate ? 'Catat\nDenda' : 'Kembalikan'}</Text>
                      </>}
                </TouchableOpacity>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MaterialIcons name="check-circle" size={60} color="#28a745" />
              <Text style={styles.emptyText}>Tidak ada peminjaman aktif</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F3F7' },
  header: { backgroundColor: '#28a745', paddingTop: 60, paddingBottom: 25, paddingHorizontal: 20 },
  backBtn: { marginBottom: 10 },
  headerTitle: { color: 'white', fontSize: 22, fontWeight: 'bold' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
  list: { padding: 20, paddingBottom: 100 },
  card: { backgroundColor: 'white', borderRadius: 16, padding: 16, marginBottom: 12, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  cardInfo: { flex: 1 },
  bookTitle: { fontSize: 16, fontWeight: 'bold', color: '#1a1a2e' },
  userName: { fontSize: 13, color: '#007AFF', marginTop: 3 },
  dateText: { fontSize: 12, color: '#666', marginTop: 4 },
  returnBtn: { width: 70, height: 70, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginLeft: 12 },
  returnText: { color: 'white', fontSize: 10, fontWeight: 'bold', textAlign: 'center', marginTop: 2 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
  emptyText: { color: '#999', fontSize: 16, marginTop: 12 },
});
