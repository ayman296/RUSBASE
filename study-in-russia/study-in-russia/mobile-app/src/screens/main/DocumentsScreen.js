// DocumentsScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../utils/theme';
import { Spinner, EmptyState } from '../../components/UI';
import { documentsAPI } from '../../api';

const DEGREES = ['all', 'bachelor', 'master', 'phd'];
const DEGREE_COLORS = { bachelor: COLORS.primary, master: '#8B5CF6', phd: '#10B981', all: COLORS.textSecondary };

export default function DocumentsScreen() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    documentsAPI.getAll({ degree: filter }).then(r => setDocs(r.data.data || [])).finally(() => setLoading(false));
  }, [filter]);

  const toggle = (id) => setExpanded(p => ({ ...p, [id]: !p[id] }));

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      {/* Filter Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
        {DEGREES.map(d => (
          <TouchableOpacity key={d} onPress={() => setFilter(d === 'all' ? '' : d)} style={[styles.tab, (filter === d || (d === 'all' && !filter)) && styles.tabActive]}>
            <Text style={[styles.tabText, (filter === d || (d === 'all' && !filter)) && { color: COLORS.white }]}>
              {d.charAt(0).toUpperCase() + d.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? <Spinner /> : (
        <ScrollView contentContainerStyle={{ padding: SPACING.xl }}>
          {docs.length === 0 ? <EmptyState icon="📄" title="No documents found" /> : docs.map(doc => (
            <View key={doc._id} style={styles.card}>
              <TouchableOpacity onPress={() => toggle(doc._id)} style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <Text style={styles.docName}>{doc.name?.en}</Text>
                    {doc.isRequired && <View style={styles.required}><Text style={styles.requiredText}>Required</Text></View>}
                  </View>
                  <View style={[styles.degreeBadge, { backgroundColor: (DEGREE_COLORS[doc.degreeLevel] || COLORS.primary) + '22' }]}>
                    <Text style={[styles.degreeText, { color: DEGREE_COLORS[doc.degreeLevel] }]}>{doc.degreeLevel}</Text>
                  </View>
                </View>
                <Text style={{ color: COLORS.textLight, fontSize: 18 }}>{expanded[doc._id] ? '▲' : '▼'}</Text>
              </TouchableOpacity>

              {expanded[doc._id] && (
                <View style={styles.cardBody}>
                  {doc.description?.en && (
                    <View style={styles.section}><Text style={styles.secLabel}>📋 Description</Text><Text style={styles.secText}>{doc.description.en}</Text></View>
                  )}
                  {doc.authenticationSteps?.en && (
                    <View style={styles.section}><Text style={styles.secLabel}>✅ Authentication Steps</Text><Text style={styles.secText}>{doc.authenticationSteps.en}</Text></View>
                  )}
                  {doc.notes?.en && (
                    <View style={[styles.section, { backgroundColor: '#FFFBEB', borderRadius: RADIUS.md, padding: SPACING.md }]}>
                      <Text style={styles.secLabel}>⚠️ Notes</Text><Text style={styles.secText}>{doc.notes.en}</Text>
                    </View>
                  )}
                </View>
              )}
            </View>
          ))}
          <View style={{ height: 24 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs:        { paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md, gap: 8 },
  tab:         { paddingHorizontal: 16, paddingVertical: 7, borderRadius: RADIUS.full, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border },
  tabActive:   { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText:     { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.textSecondary },
  card:        { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, marginBottom: SPACING.sm, ...SHADOW.sm, overflow: 'hidden' },
  cardHeader:  { flexDirection: 'row', alignItems: 'center', padding: SPACING.lg },
  docName:     { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text, flex: 1 },
  required:    { backgroundColor: '#FEF2F2', paddingHorizontal: 8, paddingVertical: 2, borderRadius: RADIUS.full },
  requiredText:{ fontSize: FONTS.sizes.xs, fontWeight: '700', color: COLORS.danger },
  degreeBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: RADIUS.full, marginTop: 4 },
  degreeText:  { fontSize: FONTS.sizes.xs, fontWeight: '700', textTransform: 'capitalize' },
  cardBody:    { borderTopWidth: 1, borderTopColor: COLORS.border, padding: SPACING.lg, gap: 12 },
  section:     {},
  secLabel:    { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  secText:     { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 22 },
});
