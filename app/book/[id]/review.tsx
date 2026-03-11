import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import client from '../../../api/client';
import useAuthStore from '../../../store/authStore';

export default function BookReviewScreen() {
  const { id } = useLocalSearchParams();
  const [rating, setRating] = useState('5');
  const [komentar, setKomentar] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async () => {
    if (!rating || !komentar) {
      Alert.alert('Error', 'Harap isi rating dan komentar');
      return;
    }

    const numRating = parseInt(rating, 10);
    if (numRating < 1 || numRating > 5) {
      Alert.alert('Error', 'Rating harus antara 1 sampai 5');
      return;
    }

    setSubmitting(true);
    try {
      await client.post('/admin/reviews', {
        id_buku: id,
        rating: numRating,
        komentar
      });
      Alert.alert('Sukses', 'Review berhasil ditambahkan! Anda mendapat 10 poin membaca.', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', err.response?.data?.message || 'Gagal menambahkan review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tulis Review</Text>
      
      <Text style={styles.label}>Rating (1-5)</Text>
      <TextInput
        style={styles.input}
        value={rating}
        onChangeText={setRating}
        keyboardType="numeric"
        maxLength={1}
      />

      <Text style={styles.label}>Komentar</Text>
      <TextInput
        style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
        value={komentar}
        onChangeText={setKomentar}
        multiline
        placeholder="Bagaimana pendapatmu tentang buku ini?"
      />

      <TouchableOpacity 
        style={styles.submitBtn} 
        onPress={handleSubmit}
        disabled={submitting}
      >
        {submitting ? <ActivityIndicator color="white" /> : <Text style={styles.btnText}>Kirim Review</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, color: '#333' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 15, marginBottom: 20, fontSize: 16 },
  submitBtn: { backgroundColor: '#007AFF', padding: 15, borderRadius: 8, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 18 }
});
