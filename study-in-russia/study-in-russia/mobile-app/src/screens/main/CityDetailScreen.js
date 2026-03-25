import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Image } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../utils/theme';
import { Spinner } from '../../components/UI';
import { citiesAPI } from '../../api';

export default function CityDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [city, setCity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    citiesAPI.getOne(id).then(r => {
      setCity(r.data.data);
      navigation.setOptions({ title: r.data.data.name?.en || '' });
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (!city) return null;

  const costs = city.livingCosts;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.background }}>
      {city.coverPhoto
        ? <Image source={{ uri: city.coverPhoto }} style={{ width: '100%', height: 220 }} />
        : <View style={{ width: '100%', height: 160, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 60 }}>🏙️</Text></View>
      }

      <View style={{ padding: SPACING.xl }}>
        <Text style={styles.name}>{city.name?.en}</Text>
        {city.description?.en && <Text style={styles.desc}>{city.description.en}</Text>}

        {/* Living Costs */}
        {costs && (
          <View style={styles.costsCard}>
            <Text style={styles.sectionTitle}>💰 Monthly Living Costs (USD)</Text>
            <View style={styles.costsGrid}>
              {[
                { label: '🏠 Accommodation', amount: costs.accommodation?.amount },
                { label: '🍽️ Food',          amount: costs.food?.amount },
                { label: '🚌 Transport',     amount: costs.transportation?.amount },
                { label: '📊 Total',         amount: costs.total?.amount, highlight: true },
              ].filter(c => c.amount > 0).map(c => (
                <View key={c.label} style={[styles.costItem, c.highlight && styles.costItemHighlight]}>
                  <Text style={styles.costLabel}>{c.label}</Text>
                  <Text style={[styles.costValue, c.highlight && { color: COLORS.primary }]}>${c.amount}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Climate */}
        {city.climate?.en && (
          <View style={styles.infoCard}>
            <Text style={styles.sectionTitle}>🌤️ Climate</Text>
            <Text style={styles.infoText}>{city.climate.en}</Text>
          </View>
        )}

        {/* Arab Community */}
        {city.arabCommunity?.en && (
          <View style={styles.infoCard}>
            <Text style={styles.sectionTitle}>🤝 Arab Community</Text>
            <Text style={styles.infoText}>{city.arabCommunity.en}</Text>
          </View>
        )}

        {/* Photos */}
        {city.photos?.length > 1 && (
          <View>
            <Text style={styles.sectionTitle}>📸 Photos</Text>
            {city.photos.slice(1).map((p, i) => (
              <Image key={i} source={{ uri: p }} style={{ width: '100%', height: 180, borderRadius: RADIUS.lg, marginBottom: SPACING.sm }} />
            ))}
          </View>
        )}
        <View style={{ height: 24 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  name:              { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.sm },
  desc:              { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, lineHeight: 24, marginBottom: SPACING.lg },
  sectionTitle:      { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md },
  costsCard:         { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.lg, ...SHADOW.sm },
  costsGrid:         { gap: 8 },
  costItem:          { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, paddingHorizontal: 12, borderRadius: RADIUS.md, backgroundColor: COLORS.background },
  costItemHighlight: { backgroundColor: COLORS.primaryLight },
  costLabel:         { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  costValue:         { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text },
  infoCard:          { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.md, ...SHADOW.sm },
  infoText:          { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 22 },
});
