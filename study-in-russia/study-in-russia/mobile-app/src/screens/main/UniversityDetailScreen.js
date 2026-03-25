import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../utils/theme';
import { Button, Spinner, Badge } from '../../components/UI';
import { universitiesAPI } from '../../api';

const DEGREE_COLORS = {
  bachelor: { bg: '#EFF6FF', text: '#1D4ED8' },
  master:   { bg: '#F5F3FF', text: '#6D28D9' },
  phd:      { bg: '#ECFDF5', text: '#065F46' },
};

export default function UniversityDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [university, setUniversity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    universitiesAPI.getOne(id).then(res => {
      setUniversity(res.data.data);
      navigation.setOptions({ title: res.data.data.name?.en || '' });
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (!university) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text>University not found</Text></View>;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView>
        {/* Cover */}
        {university.coverPhoto
          ? <Image source={{ uri: university.coverPhoto }} style={styles.cover} />
          : <View style={[styles.cover, { backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' }]}><Text style={{ fontSize: 60 }}>🏛️</Text></View>
        }

        <View style={styles.body}>
          {/* Title */}
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{university.name?.en}</Text>
              <Text style={styles.city}>📍 {university.city?.name?.en}</Text>
            </View>
            {university.ranking && <Badge label={`Rank #${university.ranking}`} color={COLORS.primary} />}
          </View>

          {/* Description */}
          {university.description?.en && (
            <Text style={styles.description}>{university.description.en}</Text>
          )}

          {/* Tags */}
          <View style={styles.tags}>
            {university.housingAvailable && (
              <View style={styles.tag}><Text style={styles.tagText}>🏠 Housing ${university.housingCost}/mo</Text></View>
            )}
            {university.website && (
              <View style={styles.tag}><Text style={styles.tagText}>🌐 {university.website.replace('https://', '')}</Text></View>
            )}
          </View>

          {/* Photos */}
          {university.photos?.length > 1 && (
            <FlatList
              data={university.photos.slice(1)}
              horizontal showsHorizontalScrollIndicator={false}
              keyExtractor={(_, i) => i.toString()}
              renderItem={({ item }) => <Image source={{ uri: item }} style={styles.photo} />}
              contentContainerStyle={{ gap: SPACING.sm, marginBottom: SPACING.lg }}
            />
          )}

          {/* Specializations */}
          <Text style={styles.sectionTitle}>📚 Specializations</Text>
          {university.specializations?.length === 0 && (
            <Text style={{ color: COLORS.textLight, fontSize: FONTS.sizes.sm }}>No specializations listed yet</Text>
          )}
          {university.specializations?.map(spec => {
            const dc = DEGREE_COLORS[spec.degree] || { bg: '#F1F5F9', text: '#475569' };
            return (
              <View key={spec._id} style={styles.specCard}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.specName}>{spec.name?.en || spec.name?.ar}</Text>
                    {spec.duration && <Text style={styles.specDetail}>⏱ {spec.duration}</Text>}
                  </View>
                  <View style={[styles.degreeBadge, { backgroundColor: dc.bg }]}>
                    <Text style={{ fontSize: FONTS.sizes.xs, fontWeight: '700', color: dc.text, textTransform: 'capitalize' }}>{spec.degree}</Text>
                  </View>
                </View>
                <Text style={styles.tuition}>${spec.annualTuition?.toLocaleString()} {spec.currency}/year</Text>
              </View>
            );
          })}

          {/* Specific Documents */}
          {university.specificDocuments?.en && (
            <View style={styles.docsBox}>
              <Text style={styles.sectionTitle}>📋 Specific Documents Required</Text>
              <Text style={{ fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 22 }}>{university.specificDocuments.en}</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* CTA */}
      <View style={styles.footer}>
        <Button
          title="Apply Now 🚀"
          onPress={() => navigation.navigate('Apply', { universityId: id, university })}
          style={{ paddingVertical: 16 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cover:        { width: '100%', height: 220 },
  body:         { padding: SPACING.xl },
  titleRow:     { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: SPACING.md },
  name:         { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.text, flex: 1, lineHeight: 30 },
  city:         { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 4 },
  description:  { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, lineHeight: 24, marginBottom: SPACING.lg },
  tags:         { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.lg },
  tag:          { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 5 },
  tagText:      { fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: '600' },
  photo:        { width: 140, height: 90, borderRadius: RADIUS.md },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md, marginTop: SPACING.sm },
  specCard:     { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.sm, ...SHADOW.sm },
  specName:     { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text },
  specDetail:   { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 3 },
  degreeBadge:  { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  tuition:      { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.primary, marginTop: SPACING.sm },
  docsBox:      { backgroundColor: '#FFFBEB', borderRadius: RADIUS.lg, padding: SPACING.lg, marginTop: SPACING.md },
  footer:       { padding: SPACING.xl, paddingBottom: 32, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.border },
});
