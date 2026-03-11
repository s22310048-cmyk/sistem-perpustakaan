import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export const BookCard = ({ book, onPress }: { book: any, onPress: () => void }) => {
  const isAvailable = book.available > 0;
  
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.iconWrap}>
        <MaterialIcons name="book" size={24} color="#007AFF" />
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{book.title}</Text>
        <Text style={styles.author}>{book.author}</Text>
        <View style={styles.categoryWrap}>
          <Text style={styles.category}>{book.category}</Text>
        </View>
      </View>
      <View style={styles.statusWrap}>
        <Text style={[styles.status, { color: isAvailable ? '#28a745' : '#dc3545' }]}>
          {isAvailable ? 'Tersedia' : 'Habis'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: 'white', padding: 15, borderRadius: 16, marginBottom: 12, flexDirection: 'row', alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 },
  iconWrap: { width: 45, height: 45, borderRadius: 12, backgroundColor: '#E1F5FE', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  author: { fontSize: 13, color: '#888', marginTop: 2 },
  categoryWrap: { backgroundColor: '#f0f0f0', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, alignSelf: 'flex-start', marginTop: 6 },
  category: { fontSize: 10, color: '#666' },
  statusWrap: { marginLeft: 10 },
  status: { fontSize: 11, fontWeight: 'bold' }
});
