// CitiesScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../utils/theme';
import { Spinner, EmptyState } from '../../components/UI';
import { citiesAPI } from '../../api';

export default function CitiesScreen({ navigation }) {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    citiesAPI.getAll().then(r => setCities(r.data.data || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <FlatList
      data={cities}
      keyExtractor={i => i._id}
      contentContainerStyle={{ padding: SPACING.xl }}
      ListEmptyComponent={<EmptyState icon="🗺️" title="No cities yet" />}
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('CityDetail', { id: item._id })} activeOpacity={0.9}>
          {item.coverPhoto
            ? <Image source={{ uri: item.coverPhoto }} style={styles.img} />
            : <View style={[styles.img, { backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' }]}><Text style={{ fontSize: 40 }}>🏙️</Text></View>
          }
          <View style={styles.info}>
            <Text style={styles.name}>{item.name?.en}</Text>
            <Text style={styles.desc} numberOfLines={2}>{item.description?.en}</Text>
            {item.livingCosts?.total?.amount > 0 && (
              <View style={styles.cost}><Text style={styles.costText}>~${item.livingCosts.total.amount}/month</Text></View>
            )}
          </View>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, overflow: 'hidden', marginBottom: SPACING.md, ...SHADOW.md },
  img:  { width: '100%', height: 160 },
  info: { padding: SPACING.lg },
  name: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.text },
  desc: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 6, lineHeight: 20 },
  cost: { marginTop: SPACING.sm, backgroundColor: '#ECFDF5', borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 4, alignSelf: 'flex-start' },
  costText: { fontSize: FONTS.sizes.xs, fontWeight: '700', color: '#065F46' },
});
