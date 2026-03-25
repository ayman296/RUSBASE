import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW, STATUS_STYLES } from '../../utils/theme';
import { Spinner, EmptyState, Button } from '../../components/UI';
import { applicationsAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';

export default function ApplicationsScreen({ navigation }) {
  const { user } = useAuth();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const res = await applicationsAPI.getMy();
      setApps(res.data.data || []);
    } catch {}
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { load(); }, []);

  if (loading) return <Spinner />;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <FlatList
        data={apps}
        keyExtractor={i => i._id}
        contentContainerStyle={{ padding: SPACING.xl }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.primary} />}
        ListEmptyComponent={
          <EmptyState
            icon="📋"
            title="No applications yet"
            description="Browse universities and apply to start your journey to Russia"
            action={
              <Button title="Browse Universities" onPress={() => navigation.navigate('HomeTab')} size="sm" style={{ marginTop: 8 }} />
            }
          />
        }
        renderItem={({ item }) => {
          const st = STATUS_STYLES[item.status] || { bg: '#F1F5F9', text: '#475569', label: item.status };
          const currentStep = ['submitted', 'under_review', 'conditionally_accepted', 'complete'].indexOf(item.status);
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('ApplicationDetail', { id: item._id })}
              activeOpacity={0.9}
            >
              <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.uniName} numberOfLines={1}>{item.university?.name?.en || 'University'}</Text>
                  <Text style={styles.spec} numberOfLines={1}>{item.specialization?.name?.en || item.degreeLevel}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: st.bg }]}>
                  <Text style={[styles.statusText, { color: st.text }]}>{st.label}</Text>
                </View>
              </View>

              {/* Progress bar */}
              {item.status !== 'rejected' && (
                <View style={styles.progressRow}>
                  {['submitted', 'under_review', 'conditionally_accepted', 'complete'].map((s, i) => (
                    <View key={s} style={{ flex: 1, alignItems: 'center' }}>
                      <View style={[styles.stepDot, i <= currentStep && styles.stepDotActive]}>
                        {i <= currentStep && <Ionicons name="checkmark" size={10} color={COLORS.white} />}
                      </View>
                      {i < 3 && <View style={[styles.stepLine, i < currentStep && styles.stepLineActive]} />}
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.cardFooter}>
                <Text style={styles.date}>Submitted {new Date(item.createdAt).toLocaleDateString()}</Text>
                <Text style={styles.docs}>{item.uploadedDocuments?.length || 0} docs</Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card:         { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.md, ...SHADOW.sm },
  cardHeader:   { flexDirection: 'row', alignItems: 'flex-start', marginBottom: SPACING.md },
  uniName:      { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text },
  spec:         { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 3, textTransform: 'capitalize' },
  statusBadge:  { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  statusText:   { fontSize: FONTS.sizes.xs, fontWeight: '700' },
  progressRow:  { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md, position: 'relative' },
  stepDot:      { width: 18, height: 18, borderRadius: 9, backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  stepDotActive:{ backgroundColor: COLORS.primary },
  stepLine:     { position: 'absolute', left: '50%', right: '-50%', height: 2, backgroundColor: COLORS.border, top: 8 },
  stepLineActive:{ backgroundColor: COLORS.primary },
  cardFooter:   { flexDirection: 'row', justifyContent: 'space-between' },
  date:         { fontSize: FONTS.sizes.xs, color: COLORS.textLight },
  docs:         { fontSize: FONTS.sizes.xs, color: COLORS.textLight },
});
