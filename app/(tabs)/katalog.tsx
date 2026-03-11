import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, ActivityIndicator, ScrollView
} from 'react-native';
import { useState } from 'react';
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const CATEGORIES = ['Semua', 'Informatika', 'Matematika', 'Teknik', 'Manajemen', 'Bahasa', 'Hukum', 'Kesehatan', 'Pendidikan'];

const CATEGORY_ICONS: Record<string, any> = {
  'Semua': 'apps', 'Informatika': 'computer', 'Matematika': 'calculate',
  'Teknik': 'settings', 'Manajemen': 'business', 'Bahasa': 'translate',
  'Hukum': 'gavel', 'Kesehatan': 'local-hospital', 'Pendidikan': 'school',
};

const CATEGORY_COLORS: Record<string, string> = {
  'Semua': '#007AFF', 'Informatika': '#007AFF', 'Matematika': '#6f42c1',
  'Teknik': '#fd7e14', 'Manajemen': '#28a745', 'Bahasa': '#17a2b8',
  'Hukum': '#6c757d', 'Kesehatan': '#dc3545', 'Pendidikan': '#e83e8c',
};

export default function KatalogScreen() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const router = useRouter();

  const books = useQuery(api.books.list, {
    searchTerm: searchTerm || undefined,
    category: selectedCategory === 'Semua' ? undefined : selectedCategory,
  });

  const filteredCount = books?.length ?? 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Katalog Perpustakaan</Text>
        <Text style={styles.headerSub}>
          {filteredCount} buku ditemukan
        </Text>
        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari judul, penulis, ISBN..."
            value={searchTerm}
            onChangeText={setSearchTerm}
            placeholderTextColor="#bbb"
            returnKeyType="search"
          />
          {searchTerm.length > 0 && (
            <TouchableOpacity onPress={() => setSearchTerm('')}>
              <Ionicons name="close-circle" size={18} color="#ccc" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filter */}
      <View style={styles.categoryContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          {CATEGORIES.map(cat => {
            const active = selectedCategory === cat;
            const color = CATEGORY_COLORS[cat];
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, active && { backgroundColor: color, borderColor: color }]}
                onPress={() => setSelectedCategory(cat)}
              >
                <MaterialIcons name={CATEGORY_ICONS[cat]} size={14} color={active ? 'white' : color} />
                <Text style={[styles.catText, active && { color: 'white' }]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Toolbar */}
      <View style={styles.toolbar}>
        <Text style={styles.toolbarText}>
          {selectedCategory !== 'Semua' ? `Kategori: ${selectedCategory}` : 'Semua Kategori'}
        </Text>
        <View style={styles.viewToggle}>
          <TouchableOpacity onPress={() => setViewMode('list')} style={[styles.toggleBtn, viewMode === 'list' && styles.toggleActive]}>
            <MaterialIcons name="view-list" size={20} color={viewMode === 'list' ? '#007AFF' : '#999'} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setViewMode('grid')} style={[styles.toggleBtn, viewMode === 'grid' && styles.toggleActive]}>
            <MaterialIcons name="grid-view" size={20} color={viewMode === 'grid' ? '#007AFF' : '#999'} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Book List */}
      {books === undefined ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Memuat katalog...</Text>
        </View>
      ) : books.length === 0 ? (
        <View style={styles.empty}>
          <MaterialIcons name="search-off" size={60} color="#ccc" />
          <Text style={styles.emptyText}>Buku tidak ditemukan</Text>
          <Text style={styles.emptySub}>Coba kata kunci lain</Text>
        </View>
      ) : viewMode === 'list' ? (
        <FlatList
          data={books}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <BookListItem book={item} router={router} color={CATEGORY_COLORS[item.category] || '#007AFF'} />
          )}
        />
      ) : (
        <FlatList
          data={books}
          keyExtractor={item => item._id}
          numColumns={2}
          contentContainerStyle={styles.gridList}
          columnWrapperStyle={{ gap: 12 }}
          renderItem={({ item }) => (
            <BookGridItem book={item} router={router} color={CATEGORY_COLORS[item.category] || '#007AFF'} />
          )}
        />
      )}
    </View>
  );
}

// ── LIST ITEM VIEW ─────────────────────────────────────────────────
function BookListItem({ book, router, color }: any) {
  const isAvail = book.available > 0;
  return (
    <TouchableOpacity
      style={styles.listCard}
      onPress={() => router.push(`/book/${book._id}`)}
      activeOpacity={0.8}
    >
      {/* Book Cover Placeholder */}
      <View style={[styles.listCover, { backgroundColor: color + '20' }]}>
        <MaterialIcons name="menu-book" size={28} color={color} />
      </View>
      {/* Info */}
      <View style={styles.listInfo}>
        <View style={[styles.catPill, { backgroundColor: color + '15' }]}>
          <Text style={[styles.catPillText, { color }]}>{book.category}</Text>
        </View>
        <Text style={styles.bookTitle} numberOfLines={2}>{book.title}</Text>
        <Text style={styles.bookAuthor}>{book.author}</Text>
        <View style={styles.listMeta}>
          <Text style={styles.metaText}>📍 {book.location}</Text>
          <Text style={styles.metaText}>📅 {book.year}</Text>
        </View>
      </View>
      {/* Availability */}
      <View style={styles.availCol}>
        <View style={[styles.availBadge, { backgroundColor: isAvail ? '#28a74520' : '#dc354520' }]}>
          <Text style={[styles.availText, { color: isAvail ? '#28a745' : '#dc3545' }]}>
            {isAvail ? book.available : 'Habis'}
          </Text>
        </View>
        {isAvail && <Text style={styles.availSub}>tersedia</Text>}
        <MaterialIcons name="chevron-right" size={20} color="#ccc" style={{ marginTop: 10 }} />
      </View>
    </TouchableOpacity>
  );
}

// ── GRID ITEM VIEW ─────────────────────────────────────────────────
function BookGridItem({ book, router, color }: any) {
  const isAvail = book.available > 0;
  return (
    <TouchableOpacity
      style={styles.gridCard}
      onPress={() => router.push(`/book/${book._id}`)}
      activeOpacity={0.8}
    >
      <View style={[styles.gridCover, { backgroundColor: color + '15' }]}>
        <MaterialIcons name="menu-book" size={36} color={color} />
        <View style={[styles.gridBadge, { backgroundColor: isAvail ? '#28a745' : '#dc3545' }]}>
          <Text style={styles.gridBadgeText}>{isAvail ? 'Tersedia' : 'Habis'}</Text>
        </View>
      </View>
      <View style={styles.gridInfo}>
        <Text style={styles.gridTitle} numberOfLines={2}>{book.title}</Text>
        <Text style={styles.gridAuthor} numberOfLines={1}>{book.author}</Text>
        <View style={[styles.catPill, { backgroundColor: color + '15', alignSelf: 'flex-start', marginTop: 6 }]}>
          <Text style={[styles.catPillText, { color }]}>{book.category}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F3F7' },
  header: { backgroundColor: '#007AFF', paddingTop: 55, paddingBottom: 20, paddingHorizontal: 20 },
  headerTitle: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  headerSub: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2, marginBottom: 14 },
  searchBar: { backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, borderRadius: 14, height: 48, gap: 8 },
  searchInput: { flex: 1, fontSize: 15, color: '#333' },
  categoryContainer: { backgroundColor: 'white', paddingVertical: 10, elevation: 2 },
  categoryScroll: { paddingHorizontal: 16, gap: 8 },
  catChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1.5, borderColor: '#e0e0e0', backgroundColor: 'white', gap: 5 },
  catText: { fontSize: 12, fontWeight: '600', color: '#555' },
  toolbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10 },
  toolbarText: { fontSize: 13, color: '#666', fontWeight: '500' },
  viewToggle: { flexDirection: 'row', gap: 4, backgroundColor: '#f1f1f1', borderRadius: 10, padding: 3 },
  toggleBtn: { padding: 5, borderRadius: 8 },
  toggleActive: { backgroundColor: 'white', elevation: 1 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#999' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#555', fontSize: 18, fontWeight: 'bold', marginTop: 12 },
  emptySub: { color: '#999', fontSize: 13, marginTop: 4 },
  list: { padding: 16, paddingBottom: 100 },
  listCard: { backgroundColor: 'white', borderRadius: 16, marginBottom: 12, flexDirection: 'row', overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6 },
  listCover: { width: 70, justifyContent: 'center', alignItems: 'center' },
  listInfo: { flex: 1, padding: 12 },
  listMeta: { flexDirection: 'row', gap: 12, marginTop: 6 },
  metaText: { fontSize: 10, color: '#999' },
  bookTitle: { fontSize: 14, fontWeight: 'bold', color: '#1a1a2e', marginTop: 4 },
  bookAuthor: { fontSize: 12, color: '#777', marginTop: 2 },
  availCol: { alignItems: 'center', justifyContent: 'center', paddingRight: 12, paddingLeft: 6 },
  availBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  availText: { fontWeight: 'bold', fontSize: 14 },
  availSub: { fontSize: 10, color: '#999', marginTop: 2 },
  catPill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, alignSelf: 'flex-start' },
  catPillText: { fontSize: 10, fontWeight: '700' },
  gridList: { padding: 16, paddingBottom: 100 },
  gridCard: { backgroundColor: 'white', borderRadius: 16, flex: 1, overflow: 'hidden', elevation: 2 },
  gridCover: { height: 120, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  gridBadge: { position: 'absolute', top: 8, right: 8, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 },
  gridBadgeText: { color: 'white', fontSize: 9, fontWeight: 'bold' },
  gridInfo: { padding: 10 },
  gridTitle: { fontSize: 13, fontWeight: 'bold', color: '#1a1a2e' },
  gridAuthor: { fontSize: 11, color: '#888', marginTop: 3 },
});
