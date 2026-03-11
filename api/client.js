import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Replace with local IP if testing on physical device (e.g., http://192.168.1.x:3000)
const API_URL = 'http://localhost:3000/api'; 

const client = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

client.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default client;
