// SearchScreen
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../utils/theme';
import { Spinner, EmptyState } from '../../components/UI';
import { universitiesAPI } from '../../api';

export default function SearchScreen({ route, navigation }) {
  const [query, setQuery] = useState(route.params?.query || '');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sort, setSort] = useState('price');

  const search = async (q = query) => {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const res = await universitiesAPI.searchSpecialization({ q, sort });
      setResults(res.data.data || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { if (query) search(); }, [sort]);
  useEffect(() => { if (route.params?.query) search(route.params.query); }, []);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={COLORS.textLight} />
        <TextInput style={styles.input} placeholder="e.g. Medicine, Law, Engineering..." placeholderTextColor={COLORS.textLight}
          value={query} onChangeText={setQuery} onSubmitEditing={() => search()} returnKeyType="search" autoFocus />
      </View>

      {results.length > 0 && (
        <View style={styles.sortRow}>
          <Text style={styles.resultCount}>{results.length} results</Text>
          <View style={styles.sortBtns}>
            {['price', 'ranking'].map(s => (
              <TouchableOpacity key={s} onPress={() => setSort(s)} style={[styles.sortBtn, sort === s && styles.sortBtnActive]}>
                <Text style={[styles.sortText, sort === s && { color: COLORS.white }]}>Sort by {s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {loading ? <Spinner /> : (
        <FlatList
          data={results}
          keyExtractor={(_, i) => i.toString()}
          contentContainerStyle={{ padding: SPACING.xl }}
          ListEmptyComponent={query ? <EmptyState icon="🔍" title="No results" description={`No universities found offering "${query}"`} /> : null}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('UniversityDetail', { id: item.universityId })} activeOpacity={0.9}>
              <View style={{ flex: 1 }}>
                <Text style={styles.specName}>{item.specialization?.name?.en}</Text>
                <Text style={styles.uniName}>{item.universityName?.en}</Text>
                <Text style={styles.city}>📍 {item.city?.name?.en}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.price}>${item.specialization?.annualTuition?.toLocaleString()}</Text>
                <Text style={styles.perYear}>/year</Text>
                {item.ranking && <Text style={styles.rank}>Rank #{item.ranking}</Text>}
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchBox:    { flexDirection: 'row', alignItems: 'center', gap: 10, margin: SPACING.xl, backgroundColor: COLORS.white, borderRadius: RADIUS.xl, paddingHorizontal: SPACING.lg, height: 50, ...SHADOW.md },
  input:        { flex: 1, fontSize: FONTS.sizes.md, color: COLORS.text },
  sortRow:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.xl, marginBottom: SPACING.sm },
  resultCount:  { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600' },
  sortBtns:     { flexDirection: 'row', gap: 8 },
  sortBtn:      { paddingHorizontal: 12, paddingVertical: 5, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.white },
  sortBtnActive:{ backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  sortText:     { fontSize: FONTS.sizes.xs, fontWeight: '600', color: COLORS.textSecondary },
  card:         { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.sm, flexDirection: 'row', alignItems: 'center', ...SHADOW.sm },
  specName:     { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text },
  uniName:      { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 3 },
  city:         { fontSize: FONTS.sizes.sm, color: COLORS.textLight, marginTop: 2 },
  price:        { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.primary },
  perYear:      { fontSize: FONTS.sizes.xs, color: COLORS.textLight },
  rank:         { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, marginTop: 3 },
});
