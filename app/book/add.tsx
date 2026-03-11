import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import client from '../../api/client';

export default function AddBookScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    judul: '',
    penulis: '',
    penerbit: '',
    tahun_terbit: '',
    isbn: '',
    id_kategori: '1', // Default 1 (Teknologi)
    jumlah_total: '1',
    lokasi_rak: ''
  });

  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });
  };

  const handleSave = async () => {
    if (!form.judul || !form.penulis || !form.jumlah_total) {
      Alert.alert('Error', 'Judul, penulis, dan jumlah buku wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        tahun_terbit: parseInt(form.tahun_terbit) || new Date().getFullYear(),
        id_kategori: parseInt(form.id_kategori) || 1,
        jumlah_total: parseInt(form.jumlah_total) || 1
      };
      
      await client.post('/books', payload);
      Alert.alert('Sukses', 'Buku berhasil ditambahkan!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Gagal menambahkan buku');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Tambah Buku Baru</Text>

      <Text style={styles.label}>Judul Buku *</Text>
      <TextInput style={styles.input} value={form.judul} onChangeText={(v) => handleChange('judul', v)} />

      <Text style={styles.label}>Penulis *</Text>
      <TextInput style={styles.input} value={form.penulis} onChangeText={(v) => handleChange('penulis', v)} />

      <Text style={styles.label}>Penerbit</Text>
      <TextInput style={styles.input} value={form.penerbit} onChangeText={(v) => handleChange('penerbit', v)} />

      <Text style={styles.label}>Tahun Terbit</Text>
      <TextInput style={styles.input} value={form.tahun_terbit} keyboardType="numeric" onChangeText={(v) => handleChange('tahun_terbit', v)} />

      <Text style={styles.label}>ISBN</Text>
      <TextInput style={styles.input} value={form.isbn} onChangeText={(v) => handleChange('isbn', v)} />

      <Text style={styles.label}>Kategori (ID)</Text>
      <TextInput style={styles.input} value={form.id_kategori} keyboardType="numeric" onChangeText={(v) => handleChange('id_kategori', v)} />

      <Text style={styles.label}>Jumlah Buku *</Text>
      <TextInput style={styles.input} value={form.jumlah_total} keyboardType="numeric" onChangeText={(v) => handleChange('jumlah_total', v)} />

      <Text style={styles.label}>Lokasi Rak</Text>
      <TextInput style={styles.input} value={form.lokasi_rak} onChangeText={(v) => handleChange('lokasi_rak', v)} />

      <TouchableOpacity style={styles.btnSave} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color="white" /> : <Text style={styles.btnText}>Simpan Buku</Text>}
      </TouchableOpacity>
      
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#555', marginBottom: 5 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 15, fontSize: 16 },
  btnSave: { backgroundColor: '#28a745', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});
