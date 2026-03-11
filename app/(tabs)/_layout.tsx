import { Tabs, Redirect } from 'expo-router';
import { MaterialIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import useAuthStore from '../../store/authStore';

export default function TabLayout() {
  const { user, token } = useAuthStore();

  if (!token) return <Redirect href="/(auth)/login" />;

  const role = user?.role;
  const isMahasiswa = role === 'mahasiswa';
  const isAdmin = role === 'administrasi' || role === 'kepala_perpus';
  const isStaff = !isMahasiswa;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          height: 65,
          paddingBottom: 10,
          paddingTop: 8,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          backgroundColor: '#fff',
          position: 'absolute',
          elevation: 10,
          shadowColor: '#000',
          shadowOpacity: 0.1,
          shadowRadius: 10,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' }
      }}>

      {/* ── HOME (semua role) ── */}
      <Tabs.Screen
        name="index"
        options={{
          title: isMahasiswa ? 'Dashboard' : 'Home',
          tabBarIcon: ({ color }) => <MaterialIcons name="dashboard" size={24} color={color} />,
        }}
      />

      {/* ── KATALOG (mahasiswa & staff) ── */}
      <Tabs.Screen
        name="katalog"
        options={{
          title: 'Katalog',
          tabBarIcon: ({ color }) => <Ionicons name="book" size={24} color={color} />,
        }}
      />

      {/* ── RIWAYAT (mahasiswa) / TRANSAKSI (staff) ── */}
      <Tabs.Screen
        name="riwayat"
        options={{
          title: isMahasiswa ? 'Riwayat' : 'Transaksi',
          tabBarIcon: ({ color }) => <MaterialIcons name="history" size={24} color={color} />,
        }}
      />

      {/* ── POIN (mahasiswa) / LAPORAN (admin) / PENGUNJUNG (staff) ── */}
      <Tabs.Screen
        name="fitur"
        options={{
          title: isMahasiswa ? 'Poin' : (isAdmin ? 'Laporan' : 'Pengunjung'),
          tabBarIcon: ({ color }) =>
            isMahasiswa
              ? <FontAwesome5 name="star" size={22} color={color} />
              : isAdmin
              ? <MaterialIcons name="bar-chart" size={24} color={color} />
              : <MaterialIcons name="qr-code-scanner" size={24} color={color} />,
        }}
      />

      {/* ── PROFIL ── */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color }) => <MaterialIcons name="person" size={24} color={color} />,
        }}
      />

      {/* Hidden screens */}
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
