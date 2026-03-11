import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function RegisterScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const registerMutation = useMutation(api.auth.register);
  
  const [form, setForm] = useState({
    nim: '',
    nama: '',
    username: '',
    password: '',
    email: '',
    fakultas: '',
    prodi: ''
  });

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleRegister = async () => {
    if (!form.nim || !form.nama || !form.username || !form.password) {
      Alert.alert('Error', 'NIM, Nama, Username, dan Password wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      await registerMutation(form);
      Alert.alert('Sukses', 'Akun berhasil dibuat. Silakan login.', [
        { text: 'OK', onPress: () => router.push('/login') }
      ]);
    } catch (err: any) {
      console.error(err);
      Alert.alert('Error', err.message || 'Gagal membuat akun');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Buat Akun Mahasiswa</Text>
      
      <TextInput
        style={styles.input}
        placeholder="NIM *"
        value={form.nim}
        onChangeText={(v) => handleChange('nim', v)}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Nama Lengkap *"
        value={form.nama}
        onChangeText={(v) => handleChange('nama', v)}
      />
      <TextInput
        style={styles.input}
        placeholder="Username *"
        value={form.username}
        onChangeText={(v) => handleChange('username', v)}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password *"
        value={form.password}
        onChangeText={(v) => handleChange('password', v)}
        secureTextEntry
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={form.email}
        onChangeText={(v) => handleChange('email', v)}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Fakultas"
        value={form.fakultas}
        onChangeText={(v) => handleChange('fakultas', v)}
      />
      <TextInput
        style={styles.input}
        placeholder="Program Studi"
        value={form.prodi}
        onChangeText={(v) => handleChange('prodi', v)}
      />

      <TouchableOpacity 
        style={styles.button} 
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Daftar Akun</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
        <Text style={styles.linkText}>Sudah punya akun? Login di sini</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#28a745',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  linkText: {
    color: '#007AFF',
    textAlign: 'center',
    fontSize: 14,
  }
});
