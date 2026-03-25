import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW, STATUS_STYLES } from '../../utils/theme';
import { Spinner, StatusBadge } from '../../components/UI';
import { applicationsAPI } from '../../api';

const STEPS = ['submitted', 'under_review', 'conditionally_accepted', 'complete'];

export default function ApplicationDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applicationsAPI.getOne(id).then(r => setApp(r.data.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (!app) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text>Not found</Text></View>;

  const currentStep = STEPS.indexOf(app.status);
  const st = STATUS_STYLES[app.status] || { bg: '#F1F5F9', text: '#475569', label: app.status };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.background }} contentContainerStyle={{ padding: SPACING.xl }}>
      {/* Status Card */}
      <View style={[styles.statusCard, { backgroundColor: st.bg }]}>
        <Text style={[styles.statusLabel, { color: st.text }]}>Application Status</Text>
        <Text style={[styles.statusValue, { color: st.text }]}>{st.label}</Text>
      </View>

      {/* Timeline */}
      {app.status !== 'rejected' && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>📊 Progress</Text>
          {STEPS.map((step, i) => (
            <View key={step} style={styles.timelineItem}>
              <View style={styles.timelineLeft}>
                <View style={[styles.timelineDot, i <= currentStep && { backgroundColor: COLORS.primary }]}>
                  {i <= currentStep && <Ionicons name="checkmark" size={12} color={COLORS.white} />}
                </View>
                {i < STEPS.length - 1 && <View style={[styles.timelineConnector, i < currentStep && { backgroundColor: COLORS.primary }]} />}
              </View>
              <Text style={[styles.timelineLabel, i <= currentStep && { color: COLORS.text, fontWeight: '700' }]}>
                {step.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* University */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>🏛️ Application Details</Text>
        {[
          ['University',      app.university?.name?.en || '—'],
          ['Specialization',  app.specialization?.name?.en || '—'],
          ['Degree',          app.degreeLevel],
          ['Submitted',       new Date(app.createdAt).toLocaleDateString()],
        ].map(([label, val]) => (
          <View key={label} style={styles.row}>
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={styles.rowValue}>{val}</Text>
          </View>
        ))}
      </View>

      {/* Personal Info */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>👤 Personal Information</Text>
        {[
          ['Full Name',   app.fullName],
          ['Email',       app.email],
          ['Phone',       app.phone || '—'],
          ['Nationality', app.nationality],
        ].map(([label, val]) => (
          <View key={label} style={styles.row}>
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={styles.rowValue}>{val}</Text>
          </View>
        ))}
      </View>

      {/* Documents */}
      {app.uploadedDocuments?.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>📎 Uploaded Documents</Text>
          {app.uploadedDocuments.map(doc => (
            <TouchableOpacity key={doc._id} style={styles.docRow} onPress={() => Linking.openURL(doc.fileUrl)}>
              <Ionicons name="document-outline" size={18} color={COLORS.primary} />
              <Text style={styles.docName} numberOfLines={1}>{doc.name}</Text>
              <View style={[styles.docStatus, {
                backgroundColor: doc.status === 'approved' ? '#ECFDF5' : doc.status === 'rejected' ? '#FEF2F2' : '#F1F5F9'
              }]}>
                <Text style={{ fontSize: FONTS.sizes.xs, fontWeight: '700', color: doc.status === 'approved' ? '#065F46' : doc.status === 'rejected' ? '#B91C1C' : '#475569' }}>
                  {doc.status}
                </Text>
              </View>
              <Ionicons name="open-outline" size={16} color={COLORS.textLight} />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* History */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>📋 Status History</Text>
        {[...(app.statusHistory || [])].reverse().map((h, i) => {
          const s = STATUS_STYLES[h.status] || { bg: '#F1F5F9', text: '#475569', label: h.status };
          return (
            <View key={i} style={styles.historyItem}>
              <View style={[styles.historyBadge, { backgroundColor: s.bg }]}>
                <Text style={[styles.historyStatus, { color: s.text }]}>{s.label}</Text>
              </View>
              <View style={{ flex: 1 }}>
                {h.note ? <Text style={styles.historyNote}>{h.note}</Text> : null}
                <Text style={styles.historyDate}>{new Date(h.updatedAt).toLocaleDateString()}</Text>
              </View>
            </View>
          );
        })}
      </View>

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  statusCard:        { borderRadius: RADIUS.xl, padding: SPACING.xl, marginBottom: SPACING.md, alignItems: 'center' },
  statusLabel:       { fontSize: FONTS.sizes.sm, fontWeight: '600', opacity: 0.7 },
  statusValue:       { fontSize: FONTS.sizes.xxl, fontWeight: '800', marginTop: 4 },
  card:              { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.md, ...SHADOW.sm },
  sectionTitle:      { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md },
  row:               { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  rowLabel:          { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  rowValue:          { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.text, textTransform: 'capitalize', flex: 1, textAlign: 'right' },
  timelineItem:      { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 0 },
  timelineLeft:      { alignItems: 'center', width: 28, marginRight: SPACING.md },
  timelineDot:       { width: 22, height: 22, borderRadius: 11, backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  timelineConnector: { width: 2, height: 28, backgroundColor: COLORS.border },
  timelineLabel:     { fontSize: FONTS.sizes.sm, color: COLORS.textLight, paddingTop: 4, textTransform: 'capitalize', flex: 1 },
  docRow:            { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  docName:           { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.text },
  docStatus:         { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  historyItem:       { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  historyBadge:      { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  historyStatus:     { fontSize: FONTS.sizes.xs, fontWeight: '700' },
  historyNote:       { fontSize: FONTS.sizes.sm, color: COLORS.text, marginBottom: 2 },
  historyDate:       { fontSize: FONTS.sizes.xs, color: COLORS.textLight },
});
