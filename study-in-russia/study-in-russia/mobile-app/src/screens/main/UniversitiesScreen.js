import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../utils/theme';
import { UniversityCard, Spinner, EmptyState } from '../../components/UI';
import { universitiesAPI, citiesAPI } from '../../api';

export default function UniversitiesScreen({ navigation }) {
  const [universities, setUniversities] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('');

  const load = useCallback(async () => {
    try {
      const [unis, c] = await Promise.all([
        universitiesAPI.getAll({ search, city: cityFilter, limit: 50 }),
        citiesAPI.getAll()
      ]);
      setUniversities(unis.data.data || []);
      setCities(c.data.data || []);
    } catch {}
    setLoading(false);
    setRefreshing(false);
  }, [search, cityFilter]);

  useEffect(() => { load(); }, [load]);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      {/* Search + Filter */}
      <View style={styles.filterBox}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={COLORS.textLight} />
          <TextInput style={styles.searchInput} placeholder="Search universities..." placeholderTextColor={COLORS.textLight}
            value={search} onChangeText={setSearch} />
        </View>
        <FlatList
          data={[{ _id: '', name: { en: 'All Cities' } }, ...cities]}
          horizontal showsHorizontalScrollIndicator={false}
          keyExtractor={i => i._id}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setCityFilter(item._id)}
              style={[styles.cityChip, cityFilter === item._id && styles.cityChipActive]}
            >
              <Text style={[styles.cityChipText, cityFilter === item._id && { color: COLORS.white }]}>
                {item.name?.en}
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingHorizontal: SPACING.xl, gap: 8, paddingVertical: SPACING.sm }}
        />
      </View>

      {loading ? <Spinner /> : (
        <FlatList
          data={universities}
          keyExtractor={i => i._id}
          contentContainerStyle={{ padding: SPACING.xl }}
          renderItem={({ item }) => (
            <UniversityCard university={item} onPress={() => navigation.navigate('UniversityDetail', { id: item._id })} />
          )}
          ListEmptyComponent={<EmptyState icon="🏛️" title="No universities found" description="Try adjusting your search or filters" />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.primary} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  filterBox:      { backgroundColor: COLORS.white, paddingTop: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  searchBar:      { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: SPACING.xl, marginBottom: SPACING.sm, backgroundColor: COLORS.background, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, height: 42 },
  searchInput:    { flex: 1, fontSize: FONTS.sizes.md, color: COLORS.text },
  cityChip:       { paddingHorizontal: 14, paddingVertical: 6, borderRadius: RADIUS.full, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
  cityChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  cityChipText:   { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textSecondary },
});
