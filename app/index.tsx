import { Redirect } from 'expo-router';
import useAuthStore from '../store/authStore';

export default function Index() {
  const { token } = useAuthStore();
  
  if (token) {
    // Sudah login → langsung ke Dashboard
    return <Redirect href="/(tabs)" />;
  }

  // Belum login → ke halaman Login
  return <Redirect href="/(auth)/login" />;
}
