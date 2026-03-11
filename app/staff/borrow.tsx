import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert, FlatList } from 'react-native';
import { useState } from 'react';
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function StaffBorrowScreen() {
  const [step, setStep] = useState<'search_user' | 'search_book' | 'confirm'>('search_user');
  const [userSearch, setUserSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [bookSearch, setBookSearch] = useState('');
  const [selectedBook, setSelectedBook] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const books = useQuery(api.books.list, { searchTerm: bookSearch });
  const borrowMutation = useMutation(api.loans.borrowBook);
  const router = useRouter();

  // Simulasi pencarian user dari mahasiswa table
  const users = useQuery(api.users.searchUsers, { query: userSearch });

  const handleBorrow = async () => {
    if (!selectedUser || !selectedBook) return;
    setLoading(true);
    try {
      await borrowMutation({ userId: selectedUser._id, bookId: selectedBook._id });
      Alert.alert("✅ Berhasil", `Buku "${selectedBook.title}" dipinjam oleh ${selectedUser.name || selectedUser.username}`, [
        { text: "OK", onPress: () => router.back() }
      ]);
    } catch (e: any) {
      Alert.alert("❌ Gagal", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pinjamkan Buku</Text>
        <Text style={styles.headerSub}>Rekam peminjaman oleh mahasiswa</Text>
      </View>

      {/* Stepper */}
      <View style={styles.stepper}>
        {['Pilih Mahasiswa', 'Pilih Buku', 'Konfirmasi'].map((label, i) => (
          <View key={i} style={styles.stepItem}>
            <View style={[styles.stepDot, { backgroundColor: step === ['search_user', 'search_book', 'confirm'][i] ? '#007AFF' : (i < ['search_user', 'search_book', 'confirm'].indexOf(step) ? '#28a745' : '#ddd') }]}>
              <Text style={styles.stepNum}>{i + 1}</Text>
            </View>
            <Text style={styles.stepLabel}>{label}</Text>
          </View>
        ))}
      </View>

      {/* Step 1: Cari Mahasiswa */}
      {step === 'search_user' && (
        <View style={styles.stepContent}>
          <Text style={styles.stepTitle}>Cari Mahasiswa</Text>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#999" />
            <TextInput
              style={styles.searchInput}
              placeholder="Nama atau username..."
              value={userSearch}
              onChangeText={setUserSearch}
            />
          </View>

          <FlatList
            data={users ?? []}
            keyExtractor={u => u._id}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.resultItem} onPress={() => { setSelectedUser(item); setStep('search_book'); }}>
                <View style={styles.resultAvatar}>
                  <Text style={styles.resultAvatarText}>{item.name?.[0] || '?'}</Text>
                </View>
                <View>
                  <Text style={styles.resultName}>{item.name || item.username}</Text>
                  <Text style={styles.resultSub}>{item.role}</Text>
                </View>
                <MaterialIcons name="chevron-right" size={24} color="#ccc" style={{ marginLeft: 'auto' }} />
              </TouchableOpacity>
            )}
            ListEmptyComponent={<Text style={styles.empty}>Ketik nama mahasiswa di atas</Text>}
          />
        </View>
      )}

      {/* Step 2: Cari Buku */}
      {step === 'search_book' && (
        <View style={styles.stepContent}>
          <Text style={styles.stepTitle}>Pilih Buku untuk {selectedUser?.name || selectedUser?.username}</Text>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#999" />
            <TextInput
              style={styles.searchInput}
              placeholder="Cari judul buku..."
              value={bookSearch}
              onChangeText={setBookSearch}
            />
          </View>

          <FlatList
            data={(books ?? []).filter(b => b.available > 0)}
            keyExtractor={b => b._id}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.resultItem} onPress={() => { setSelectedBook(item); setStep('confirm'); }}>
                <View style={[styles.resultAvatar, { backgroundColor: '#E1F5FE' }]}>
                  <MaterialIcons name="book" size={22} color="#007AFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.resultName}>{item.title}</Text>
                  <Text style={styles.resultSub}>{item.author} • {item.available} tersedia</Text>
                </View>
                <MaterialIcons name="chevron-right" size={24} color="#ccc" />
              </TouchableOpacity>
            )}
            ListEmptyComponent={<Text style={styles.empty}>Tidak ada buku tersedia</Text>}
          />
          <TouchableOpacity style={styles.backStepBtn} onPress={() => setStep('search_user')}>
            <Text style={styles.backStepText}>← Ganti Mahasiswa</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Step 3: Konfirmasi */}
      {step === 'confirm' && (
        <View style={styles.stepContent}>
          <Text style={styles.stepTitle}>Konfirmasi Peminjaman</Text>

          <View style={styles.confirmCard}>
            <Text style={styles.confirmLabel}>Mahasiswa</Text>
            <Text style={styles.confirmValue}>{selectedUser?.name || selectedUser?.username}</Text>
            <Text style={styles.confirmSub}>{selectedUser?.role}</Text>
          </View>

          <View style={styles.confirmCard}>
            <Text style={styles.confirmLabel}>Buku</Text>
            <Text style={styles.confirmValue}>{selectedBook?.title}</Text>
            <Text style={styles.confirmSub}>Penulis: {selectedBook?.author}</Text>
            <Text style={styles.confirmSub}>Kategori: {selectedBook?.category}</Text>
            <Text style={styles.confirmSub}>
              Durasi: {selectedBook?.category === 'Buku Khusus' ? '3 hari' : '7 hari'}
            </Text>
          </View>

          <View style={styles.confirmCard}>
            <Text style={styles.confirmLabel}>Jatuh Tempo</Text>
            <Text style={styles.confirmValue}>
              {new Date(Date.now() + (selectedBook?.category === 'Buku Khusus' ? 3 : 7) * 86400000).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </Text>
          </View>

          <TouchableOpacity style={styles.confirmBtn} onPress={handleBorrow} disabled={loading}>
            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.confirmBtnText}>KONFIRMASI PEMINJAMAN</Text>}
          </TouchableOpacity>
          <TouchableOpacity style={styles.backStepBtn} onPress={() => setStep('search_book')}>
            <Text style={styles.backStepText}>← Ganti Buku</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F3F7' },
  header: { backgroundColor: '#007AFF', paddingTop: 60, paddingBottom: 25, paddingHorizontal: 20 },
  backBtn: { marginBottom: 10 },
  headerTitle: { color: 'white', fontSize: 22, fontWeight: 'bold' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
  stepper: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: 'white', paddingVertical: 16, elevation: 2 },
  stepItem: { alignItems: 'center', width: 90 },
  stepDot: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  stepNum: { color: 'white', fontWeight: 'bold', fontSize: 13 },
  stepLabel: { fontSize: 10, color: '#666', textAlign: 'center' },
  stepContent: { flex: 1, padding: 20 },
  stepTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 15 },
  searchBar: { backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, borderRadius: 14, height: 50, marginBottom: 15, elevation: 2 },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 16 },
  resultItem: { backgroundColor: 'white', padding: 15, borderRadius: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center', elevation: 1 },
  resultAvatar: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#007AFF', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  resultAvatarText: { color: 'white', fontWeight: 'bold', fontSize: 18 },
  resultName: { fontWeight: 'bold', fontSize: 15, color: '#333' },
  resultSub: { fontSize: 12, color: '#888', marginTop: 2 },
  empty: { textAlign: 'center', color: '#999', marginTop: 40 },
  backStepBtn: { marginTop: 15, alignItems: 'center' },
  backStepText: { color: '#007AFF', fontSize: 14 },
  confirmCard: { backgroundColor: 'white', padding: 18, borderRadius: 16, marginBottom: 12, elevation: 2 },
  confirmLabel: { fontSize: 11, color: '#999', marginBottom: 4 },
  confirmValue: { fontSize: 17, fontWeight: 'bold', color: '#1a1a2e' },
  confirmSub: { fontSize: 13, color: '#666', marginTop: 4 },
  confirmBtn: { backgroundColor: '#007AFF', padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 10, elevation: 3 },
  confirmBtnText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
});
