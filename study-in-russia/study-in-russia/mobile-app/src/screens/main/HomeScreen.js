import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, RefreshControl, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../utils/theme';
import { UniversityCard, Spinner } from '../../components/UI';
import { universitiesAPI, currencyAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [universities, setUniversities] = useState([]);
  const [currency, setCurrency] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');

  const load = async () => {
    try {
      const [unis, cur] = await Promise.all([
        universitiesAPI.getAll({ featured: true, limit: 5 }),
        currencyAPI.get()
      ]);
      setUniversities(unis.data.data || []);
      setCurrency(cur.data.data);
    } catch {}
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { load(); }, []);

  const handleSearch = () => {
    if (searchText.trim()) navigation.navigate('Search', { query: searchText.trim() });
  };

  const QUICK_LINKS = [
    { icon: '🏛️', label: 'Universities', screen: 'Universities' },
    { icon: '🗺️', label: 'Cities',        screen: 'Cities' },
    { icon: '📄', label: 'Documents',     screen: 'Documents' },
    { icon: '📚', label: 'Study Info',    screen: 'StudyInfo' },
    { icon: '💱', label: 'Currency',      screen: 'Currency' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.fullName?.split(' ')[0] || 'Welcome'} 👋</Text>
            <Text style={styles.headerSub}>Find your perfect university in Russia</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('ProfileTab')} style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.fullName?.[0] || '?'}</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchWrapper}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color={COLORS.textLight} style={{ marginRight: 10 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search specialization... (Medicine, Law...)"
              placeholderTextColor={COLORS.textLight}
              value={searchText}
              onChangeText={setSearchText}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={handleSearch} style={styles.searchBtn}>
                <Text style={{ color: COLORS.white, fontSize: FONTS.sizes.sm, fontWeight: '700' }}>Search</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Quick Links */}
        <View style={styles.quickLinks}>
          {QUICK_LINKS.map(({ icon, label, screen }) => (
            <TouchableOpacity key={screen} onPress={() => navigation.navigate(screen)} style={styles.quickItem} activeOpacity={0.8}>
              <View style={styles.quickIcon}><Text style={{ fontSize: 22 }}>{icon}</Text></View>
              <Text style={styles.quickLabel}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Currency Banner */}
        {currency && (
          <TouchableOpacity onPress={() => navigation.navigate('Currency')} style={styles.currencyBanner} activeOpacity={0.9}>
            <View>
              <Text style={styles.currencyTitle}>💱 Exchange Rates</Text>
              <Text style={styles.currencyRate}>1 USD = {currency.usdToRub} RUB</Text>
            </View>
            <View style={styles.currencyRight}>
              <Text style={styles.currencySmall}>1 EGP = {currency.egpToRub} RUB</Text>
              <Text style={styles.currencySmall}>Tap for calculator →</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Featured Universities */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🏛️ Featured Universities</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Universities')}>
              <Text style={styles.seeAll}>See all →</Text>
            </TouchableOpacity>
          </View>

          {loading ? <Spinner /> : universities.length === 0 ? (
            <Text style={{ color: COLORS.textLight, fontSize: FONTS.sizes.sm, textAlign: 'center', paddingVertical: 20 }}>No universities yet</Text>
          ) : universities.map(uni => (
            <UniversityCard key={uni._id} university={uni} onPress={() => navigation.navigate('UniversityDetail', { id: uni._id })} />
          ))}
        </View>

        {/* Apply Banner */}
        <TouchableOpacity style={styles.applyBanner} activeOpacity={0.9} onPress={() => navigation.navigate('Universities')}>
          <Text style={styles.applyTitle}>Ready to apply? 🚀</Text>
          <Text style={styles.applyDesc}>Browse universities, find your specialization, and submit your application — all in one place.</Text>
          <View style={styles.applyBtn}><Text style={styles.applyBtnText}>Browse Universities</Text></View>
        </TouchableOpacity>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.xl, paddingTop: SPACING.md, paddingBottom: SPACING.lg },
  greeting:       { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.text },
  headerSub:      { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  avatar:         { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText:     { color: COLORS.white, fontWeight: '700', fontSize: FONTS.sizes.lg },
  searchWrapper:  { paddingHorizontal: SPACING.xl, marginBottom: SPACING.lg },
  searchBar:      { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: RADIUS.xl, paddingHorizontal: SPACING.md, height: 50, ...SHADOW.md },
  searchInput:    { flex: 1, fontSize: FONTS.sizes.md, color: COLORS.text },
  searchBtn:      { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 6 },
  quickLinks:     { flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: SPACING.md, marginBottom: SPACING.xl },
  quickItem:      { alignItems: 'center', gap: 6 },
  quickIcon:      { width: 52, height: 52, borderRadius: RADIUS.md, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', ...SHADOW.sm },
  quickLabel:     { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600' },
  currencyBanner: { marginHorizontal: SPACING.xl, borderRadius: RADIUS.xl, backgroundColor: COLORS.primary, padding: SPACING.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.xl },
  currencyTitle:  { color: 'rgba(255,255,255,0.85)', fontSize: FONTS.sizes.sm, fontWeight: '600' },
  currencyRate:   { color: COLORS.white, fontSize: FONTS.sizes.xl, fontWeight: '800', marginTop: 2 },
  currencyRight:  { alignItems: 'flex-end', gap: 4 },
  currencySmall:  { color: 'rgba(255,255,255,0.8)', fontSize: FONTS.sizes.xs },
  section:        { paddingHorizontal: SPACING.xl },
  sectionHeader:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.md },
  sectionTitle:   { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.text },
  seeAll:         { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: '600' },
  applyBanner:    { margin: SPACING.xl, borderRadius: RADIUS.xl, backgroundColor: '#0F172A', padding: SPACING.xl },
  applyTitle:     { color: COLORS.white, fontSize: FONTS.sizes.xl, fontWeight: '800', marginBottom: 8 },
  applyDesc:      { color: 'rgba(255,255,255,0.65)', fontSize: FONTS.sizes.sm, lineHeight: 20, marginBottom: SPACING.lg },
  applyBtn:       { backgroundColor: COLORS.white, borderRadius: RADIUS.md, paddingVertical: 12, alignItems: 'center' },
  applyBtnText:   { color: '#0F172A', fontWeight: '700', fontSize: FONTS.sizes.md },
});
