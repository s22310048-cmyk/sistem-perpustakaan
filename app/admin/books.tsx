import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  ActivityIndicator, Alert, Modal, ScrollView, Switch
} from 'react-native';
import { useState } from 'react';
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const CATEGORIES = ['Informatika', 'Matematika', 'Teknik', 'Manajemen', 'Bahasa', 'Hukum', 'Kesehatan', 'Pendidikan', 'Buku Khusus', 'Lainnya'];

type BookForm = {
  title: string; author: string; publisher: string; year: string;
  isbn: string; category: string; total: string; location: string;
};

const emptyForm: BookForm = {
  title: '', author: '', publisher: '', year: new Date().getFullYear().toString(),
  isbn: '', category: 'Informatika', total: '1', location: '',
};

export default function AdminBooksScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editBook, setEditBook] = useState<any>(null);
  const [form, setForm] = useState<BookForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState('Semua');

  const books = useQuery(api.books.list, {
    searchTerm: search || undefined,
    category: filterCat === 'Semua' ? undefined : filterCat,
  });
  const addBook = useMutation(api.books.addBook);
  const updateBook = useMutation(api.books.updateBook);
  const deleteBook = useMutation(api.books.deleteBook);

  const openAdd = () => {
    setEditBook(null);
    setForm(emptyForm);
    setModalVisible(true);
  };

  const openEdit = (book: any) => {
    setEditBook(book);
    setForm({
      title: book.title,
      author: book.author,
      publisher: book.publisher,
      year: book.year.toString(),
      isbn: book.isbn,
      category: book.category,
      total: book.total.toString(),
      location: book.location,
    });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.author || !form.isbn || !form.location) {
      Alert.alert("Peringatan", "Judul, Penulis, ISBN, dan Lokasi wajib diisi.");
      return;
    }
    setSaving(true);
    try {
      if (editBook) {
        await updateBook({
          bookId: editBook._id as Id<"books">,
          title: form.title,
          author: form.author,
          publisher: form.publisher,
          year: parseInt(form.year) || new Date().getFullYear(),
          category: form.category,
          total: parseInt(form.total) || 1,
          location: form.location,
        });
        Alert.alert("✅ Berhasil", "Data buku berhasil diperbarui.");
      } else {
        await addBook({
          title: form.title,
          author: form.author,
          publisher: form.publisher,
          year: parseInt(form.year) || new Date().getFullYear(),
          isbn: form.isbn,
          category: form.category,
          total: parseInt(form.total) || 1,
          location: form.location,
        });
        Alert.alert("✅ Berhasil", "Buku baru berhasil ditambahkan ke katalog.");
      }
      setModalVisible(false);
    } catch (e: any) {
      Alert.alert("❌ Gagal", e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (book: any) => {
    Alert.alert(
      "Hapus Buku",
      `Yakin ingin menghapus "${book.title}"? Data tidak bisa dikembalikan.`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus", style: "destructive",
          onPress: async () => {
            try {
              await deleteBook({ bookId: book._id as Id<"books"> });
              Alert.alert("✅ Terhapus", "Buku berhasil dihapus dari katalog.");
            } catch (e: any) {
              Alert.alert("❌ Gagal", e.message);
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Manajemen Koleksi</Text>
            <Text style={styles.headerSub}>{books?.length ?? 0} buku dalam katalog</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
            <MaterialIcons name="add" size={26} color="white" />
          </TouchableOpacity>
        </View>
        {/* Search */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari buku..."
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      {/* Category Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar} contentContainerStyle={styles.filterContent}>
        {['Semua', ...CATEGORIES].map(cat => (
          <TouchableOpacity
            key={cat}
            style={[styles.filterChip, filterCat === cat && styles.filterChipActive]}
            onPress={() => setFilterCat(cat)}
          >
            <Text style={[styles.filterChipText, filterCat === cat && styles.filterChipTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Book List */}
      {books === undefined ? (
        <ActivityIndicator style={{ flex: 1 }} size="large" color="#f39c12" />
      ) : (
        <FlatList
          data={books}
          keyExtractor={b => b._id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.bookCard}>
              <View style={styles.bookCover}>
                <MaterialIcons name="menu-book" size={26} color="#f39c12" />
              </View>
              <View style={styles.bookInfo}>
                <Text style={styles.bookTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.bookMeta}>{item.author}</Text>
                <View style={styles.bookTags}>
                  <View style={styles.tag}><Text style={styles.tagText}>{item.category}</Text></View>
                  <View style={[styles.tag, { backgroundColor: item.available > 0 ? '#d4edda' : '#f8d7da' }]}>
                    <Text style={[styles.tagText, { color: item.available > 0 ? '#155724' : '#721c24' }]}>
                      {item.available}/{item.total} tersedia
                    </Text>
                  </View>
                </View>
                <Text style={styles.bookLocation}>📍 {item.location} • ISBN: {item.isbn}</Text>
              </View>
              {/* Actions */}
              <View style={styles.actions}>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#007AFF20' }]} onPress={() => openEdit(item)}>
                  <MaterialIcons name="edit" size={18} color="#007AFF" />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#dc354520' }]} onPress={() => handleDelete(item)}>
                  <MaterialIcons name="delete" size={18} color="#dc3545" />
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MaterialIcons name="library-books" size={60} color="#ccc" />
              <Text style={styles.emptyText}>Tidak ada buku ditemukan</Text>
              <TouchableOpacity style={styles.emptyBtn} onPress={openAdd}>
                <Text style={styles.emptyBtnText}>+ Tambah Buku Baru</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      {/* ── ADD/EDIT MODAL ─────────────────────────────────────── */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <MaterialIcons name="close" size={26} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{editBook ? 'Edit Buku' : 'Tambah Buku Baru'}</Text>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
              {saving ? <ActivityIndicator size="small" color="white" /> : <Text style={styles.saveBtnText}>Simpan</Text>}
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            <Field label="Judul Buku *" value={form.title} onChangeText={t => setForm(f => ({ ...f, title: t }))} placeholder="Masukkan judul buku" />
            <Field label="Penulis *" value={form.author} onChangeText={t => setForm(f => ({ ...f, author: t }))} placeholder="Nama penulis" />
            <Field label="Penerbit" value={form.publisher} onChangeText={t => setForm(f => ({ ...f, publisher: t }))} placeholder="Nama penerbit" />
            <Field label="Tahun Terbit" value={form.year} onChangeText={t => setForm(f => ({ ...f, year: t }))} placeholder="Tahun" keyboardType="numeric" />
            <Field label="ISBN *" value={form.isbn} onChangeText={t => setForm(f => ({ ...f, isbn: t }))} placeholder="978-xxx-xxx-xxx-x" editable={!editBook} />

            <Text style={styles.fieldLabel}>Kategori *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }} contentContainerStyle={{ gap: 8 }}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catOption, form.category === cat && styles.catOptionActive]}
                  onPress={() => setForm(f => ({ ...f, category: cat }))}
                >
                  <Text style={[styles.catOptionText, form.category === cat && { color: 'white' }]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Field label="Jumlah Total" value={form.total} onChangeText={t => setForm(f => ({ ...f, total: t }))} placeholder="Jumlah buku" keyboardType="numeric" />
            <Field label="Lokasi Rak *" value={form.location} onChangeText={t => setForm(f => ({ ...f, location: t }))} placeholder="Contoh: Rak A1" />

            <View style={{ height: 50 }} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

function Field({ label, value, onChangeText, placeholder, keyboardType, editable = true }: any) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.fieldInput, !editable && { backgroundColor: '#f5f5f5', color: '#999' }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#bbb"
        keyboardType={keyboardType}
        editable={editable}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F3F7' },
  header: { backgroundColor: '#f39c12', paddingTop: 55, paddingBottom: 18, paddingHorizontal: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  headerCenter: { flex: 1, marginHorizontal: 12 },
  headerTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 },
  addBtn: { backgroundColor: 'rgba(255,255,255,0.25)', width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  searchBar: { backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, borderRadius: 12, height: 44, gap: 8 },
  searchInput: { flex: 1, fontSize: 15, color: '#333' },
  filterBar: { backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#f1f1f1', maxHeight: 50 },
  filterContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 16, backgroundColor: '#f5f5f5' },
  filterChipActive: { backgroundColor: '#f39c12' },
  filterChipText: { fontSize: 12, color: '#666', fontWeight: '600' },
  filterChipTextActive: { color: 'white' },
  list: { padding: 16, paddingBottom: 100 },
  bookCard: { backgroundColor: 'white', borderRadius: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center', padding: 12, elevation: 2 },
  bookCover: { width: 50, height: 60, borderRadius: 10, backgroundColor: '#FEF3CD', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  bookInfo: { flex: 1 },
  bookTitle: { fontSize: 14, fontWeight: 'bold', color: '#1a1a2e' },
  bookMeta: { fontSize: 12, color: '#888', marginTop: 2 },
  bookTags: { flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' },
  tag: { backgroundColor: '#e9ecef', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  tagText: { fontSize: 10, color: '#555', fontWeight: '600' },
  bookLocation: { fontSize: 10, color: '#aaa', marginTop: 5 },
  actions: { gap: 6 },
  actionBtn: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  empty: { flex: 1, marginTop: 80, alignItems: 'center' },
  emptyText: { color: '#999', fontSize: 16, marginTop: 12 },
  emptyBtn: { marginTop: 16, backgroundColor: '#f39c12', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  emptyBtnText: { color: 'white', fontWeight: 'bold' },
  // Modal
  modal: { flex: 1, backgroundColor: '#F2F3F7' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#eee', paddingTop: 50 },
  modalTitle: { flex: 1, fontSize: 18, fontWeight: 'bold', color: '#333', textAlign: 'center' },
  saveBtn: { backgroundColor: '#f39c12', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, minWidth: 70, alignItems: 'center' },
  saveBtnText: { color: 'white', fontWeight: 'bold' },
  modalBody: { flex: 1, padding: 20 },
  fieldWrap: { marginBottom: 16 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6 },
  fieldInput: { backgroundColor: 'white', borderRadius: 12, padding: 14, fontSize: 15, color: '#333', borderWidth: 1, borderColor: '#eee' },
  catOption: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, backgroundColor: '#f5f5f5', borderWidth: 1, borderColor: '#eee' },
  catOptionActive: { backgroundColor: '#f39c12', borderColor: '#f39c12' },
  catOptionText: { fontSize: 13, fontWeight: '600', color: '#555' },
});
