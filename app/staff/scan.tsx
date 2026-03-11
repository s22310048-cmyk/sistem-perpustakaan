import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, Alert, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const purposes = [
  'Belajar / Membaca', 'Pinjam Buku', 'Kembalikan Buku', 
  'Mencari Referensi', 'Tugas Akhir', 'Diskusi Kelompok', 'Lainnya'
];

export default function StaffScanScreen() {
  const router = useRouter();
  const [nim, setNim] = useState('');
  const [purpose, setPurpose] = useState(purposes[0]);
  const [loading, setLoading] = useState(false);
  const [lastVisit, setLastVisit] = useState<any>(null);

  const recordVisit = useMutation(api.visits.recordVisit);

  const handleRecord = async () => {
    if (!nim.trim()) { Alert.alert("Error", "Masukkan NIM mahasiswa"); return; }
    setLoading(true);
    try {
      const result = await recordVisit({ nim: nim.trim(), purpose });
      setLastVisit(result);
      setNim('');
      Alert.alert("✅ Berhasil Dicatat", `${result.nama}\n${result.nim}\n${result.fakultas}\n\nTujuan: ${purpose}`);
    } catch (e: any) {
      Alert.alert("❌ Gagal", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rekam Pengunjung</Text>
        <Text style={styles.headerSub}>Masukkan NIM atau scan kartu mahasiswa</Text>
      </View>

      <View style={styles.content}>
        {/* NIM Input */}
        <Text style={styles.label}>NIM Mahasiswa</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.nimInput}
            placeholder="Contoh: 2100012345"
            value={nim}
            onChangeText={setNim}
            keyboardType="numeric"
            autoFocus
          />
          <TouchableOpacity style={styles.scanIcon}>
            <MaterialIcons name="qr-code-scanner" size={28} color="#6f42c1" />
          </TouchableOpacity>
        </View>

        {/* Purpose */}
        <Text style={styles.label}>Tujuan Kedatangan</Text>
        <FlatList
          data={purposes}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.purposeList}
          keyExtractor={p => p}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.purposeChip, { backgroundColor: purpose === item ? '#6f42c1' : '#f1f1f1' }]}
              onPress={() => setPurpose(item)}
            >
              <Text style={[styles.purposeText, { color: purpose === item ? 'white' : '#555' }]}>{item}</Text>
            </TouchableOpacity>
          )}
        />

        {/* Record Button */}
        <TouchableOpacity style={styles.recordBtn} onPress={handleRecord} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <MaterialIcons name="how-to-reg" size={24} color="white" />
              <Text style={styles.recordBtnText}>CATAT KUNJUNGAN</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Last scan result */}
        {lastVisit && (
          <View style={styles.successCard}>
            <MaterialIcons name="check-circle" size={30} color="#28a745" />
            <View style={styles.successInfo}>
              <Text style={styles.successName}>{lastVisit.nama}</Text>
              <Text style={styles.successSub}>{lastVisit.nim} • {lastVisit.fakultas}</Text>
              <Text style={styles.successTime}>Dicatat pada {new Date().toLocaleTimeString('id-ID')}</Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F3F7' },
  header: { backgroundColor: '#6f42c1', paddingTop: 60, paddingBottom: 25, paddingHorizontal: 20 },
  headerTitle: { color: 'white', fontSize: 22, fontWeight: 'bold', marginTop: 10 },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
  content: { flex: 1, padding: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#444', marginBottom: 8, marginTop: 20 },
  inputRow: { flexDirection: 'row', backgroundColor: 'white', borderRadius: 14, elevation: 2, overflow: 'hidden' },
  nimInput: { flex: 1, padding: 16, fontSize: 20, fontWeight: 'bold', letterSpacing: 2 },
  scanIcon: { padding: 16, justifyContent: 'center', alignItems: 'center' },
  purposeList: { paddingVertical: 4 },
  purposeChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginRight: 8 },
  purposeText: { fontWeight: '600', fontSize: 13 },
  recordBtn: { backgroundColor: '#6f42c1', padding: 18, borderRadius: 16, marginTop: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, elevation: 4 },
  recordBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  successCard: { backgroundColor: '#d4edda', padding: 16, borderRadius: 16, marginTop: 20, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#c3e6cb' },
  successInfo: { marginLeft: 12 },
  successName: { fontWeight: 'bold', fontSize: 16, color: '#155724' },
  successSub: { fontSize: 13, color: '#28a745', marginTop: 2 },
  successTime: { fontSize: 11, color: '#666', marginTop: 4 },
});
