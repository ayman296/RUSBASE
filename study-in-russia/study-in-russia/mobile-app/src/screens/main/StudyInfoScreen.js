import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../utils/theme';
import { Spinner } from '../../components/UI';
import { studyInfoAPI } from '../../api';

export default function StudyInfoScreen() {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studyInfoAPI.get().then(r => setInfo(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const DEGREES = [
    { level: "Bachelor's", duration: '4-6 years', emoji: '🎓', desc: info?.degreeInfo?.bachelor?.requirements?.en || 'Complete all required courses and pass final exams.' },
    { level: "Master's",   duration: '2 years',   emoji: '📜', desc: info?.degreeInfo?.master?.requirements?.en  || 'Research-based or coursework program.' },
    { level: 'PhD',        duration: '3-4 years', emoji: '🏆', desc: info?.degreeInfo?.phd?.requirements?.en    || 'Original research contributing to the field.' },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.background }} contentContainerStyle={{ padding: SPACING.xl }}>
      {/* Overview */}
      {info?.overview?.en && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🇷🇺 Overview</Text>
          <Text style={styles.cardText}>{info.overview.en}</Text>
        </View>
      )}

      {/* Degree levels */}
      <Text style={styles.sectionTitle}>📚 Degree Levels</Text>
      {DEGREES.map(d => (
        <View key={d.level} style={styles.degreeCard}>
          <View style={styles.degreeHeader}>
            <Text style={{ fontSize: 28 }}>{d.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.degreeName}>{d.level}</Text>
              <Text style={styles.degreeDur}>⏱ {d.duration}</Text>
            </View>
          </View>
          <Text style={styles.degreeDesc}>{d.desc}</Text>
        </View>
      ))}

      {/* Study Languages */}
      {info?.studyLanguages?.en && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🗣️ Study Languages</Text>
          <Text style={styles.cardText}>{info.studyLanguages.en}</Text>
        </View>
      )}

      {/* Preparatory Year */}
      {info?.preparatoryYear?.en && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📖 Preparatory Year</Text>
          <Text style={styles.cardText}>{info.preparatoryYear.en}</Text>
        </View>
      )}

      {/* General Tips */}
      {info?.generalTips?.en && (
        <View style={[styles.card, { backgroundColor: '#FFFBEB' }]}>
          <Text style={styles.cardTitle}>💡 General Tips</Text>
          <Text style={styles.cardText}>{info.generalTips.en}</Text>
        </View>
      )}
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sectionTitle:  { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md, marginTop: SPACING.sm },
  card:          { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.md, ...SHADOW.sm },
  cardTitle:     { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.sm },
  cardText:      { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 22 },
  degreeCard:    { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.sm, ...SHADOW.sm },
  degreeHeader:  { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.sm },
  degreeName:    { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.text },
  degreeDur:     { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 2 },
  degreeDesc:    { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20 },
});
