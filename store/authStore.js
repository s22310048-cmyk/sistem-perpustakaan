import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isLoading: true, // Default true agar _layout menunggu
  error: null,

  setAuth: async (user, token) => {
    try {
      await AsyncStorage.setItem('userToken', token);
      await AsyncStorage.setItem('userData', JSON.stringify(user));
      set({ user, token, isLoading: false, error: null });
    } catch (e) {
      console.error("AuthStore: Gagal simpan auth", e);
    }
  },

  setError: (error) => set({ error, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),

  logout: async () => {
    // Set token null dulu agar AuthGuard langsung redirect ke Login
    set({ user: null, token: null, isLoading: false });
    try {
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('userData');
    } catch (error) {
      console.error("AuthStore: Gagal hapus storage saat logout", error);
    }
  },

  checkAuthStatus: async () => {
    try {
      console.log("AuthStore: Mengambil data dari storage...");
      // Tambahkan timeout manual agar tidak stuck jika AsyncStorage error
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Storage Timeout")), 3000)
      );

      const fetchDataPromise = (async () => {
        const token = await AsyncStorage.getItem('userToken');
        const userData = await AsyncStorage.getItem('userData');
        return { token, userData };
      })();

      const { token, userData } = await Promise.race([fetchDataPromise, timeoutPromise]);
      
      console.log("AuthStore: Data ditemukan =", !!token);
      
      if (token && userData) {
        set({ user: JSON.parse(userData), token, isLoading: false });
      } else {
        set({ user: null, token: null, isLoading: false });
      }
    } catch (error) {
      console.error("AuthStore: Error atau Timeout storage", error);
      // Jika error/timeout, paksa ke state logout agar user bisa masuk ke Login screen
      set({ user: null, token: null, isLoading: false });
    }
  }
}));

export default useAuthStore;
