import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../utils/theme';
import { Button, Input } from '../../components/UI';
import { applicationsAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';

export default function ApplyScreen({ route, navigation }) {
  const { universityId, university } = route.params || {};
  const { user } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    nationality: user?.nationality || '',
    degreeLevel: 'bachelor',
    specializationId: '',
  });
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Required';
    if (!form.email.trim()) e.email = 'Required';
    if (!form.nationality.trim()) e.nationality = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const pickDoc = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: '*/*', multiple: true });
    if (!result.canceled) setDocs(prev => [...prev, ...result.assets]);
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    if (!universityId) return Alert.alert('Error', 'No university selected');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('data', JSON.stringify({
        universityId,
        specializationId: form.specializationId || undefined,
        degreeLevel: form.degreeLevel,
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        nationality: form.nationality,
      }));
      docs.forEach(doc => {
        fd.append('documents', { uri: doc.uri, name: doc.name, type: doc.mimeType || 'application/octet-stream' });
      });
      await applicationsAPI.submit(fd);
      Alert.alert('✅ Application Submitted!', 'Your application has been received. You will be notified of any updates.', [
        { text: 'View My Application', onPress: () => navigation.navigate('AppsTab') },
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const specializations = university?.specializations?.filter(s => s.degree === form.degreeLevel) || [];

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1, backgroundColor: COLORS.background }} contentContainerStyle={{ padding: SPACING.xl }}>
        {/* University */}
        {university && (
          <View style={styles.uniCard}>
            <Text style={styles.uniName}>{university.name?.en}</Text>
            <Text style={styles.uniCity}>📍 {university.city?.name?.en || ''}</Text>
          </View>
        )}

        {/* Personal Info */}
        <Text style={styles.sectionTitle}>👤 Personal Information</Text>
        <Input label="Full Name *" value={form.fullName} onChangeText={v => f('fullName', v)} error={errors.fullName} placeholder="As in passport" />
        <Input label="Email *" value={form.email} onChangeText={v => f('email', v)} error={errors.email} keyboardType="email-address" autoCapitalize="none" />
        <Input label="Phone Number" value={form.phone} onChangeText={v => f('phone', v)} keyboardType="phone-pad" placeholder="+20 1234 567890" />
        <Input label="Nationality *" value={form.nationality} onChangeText={v => f('nationality', v)} error={errors.nationality} placeholder="e.g. Egyptian" />

        {/* Degree */}
        <Text style={styles.sectionTitle}>🎓 Program</Text>
        <View style={styles.degreeRow}>
          {['bachelor', 'master', 'phd'].map(d => (
            <TouchableOpacity key={d} onPress={() => { f('degreeLevel', d); f('specializationId', ''); }}
              style={[styles.degreeBtn, form.degreeLevel === d && styles.degreeBtnActive]}>
              <Text style={[styles.degreeBtnText, form.degreeLevel === d && { color: COLORS.white }]}>
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Specialization */}
        {specializations.length > 0 && (
          <View style={styles.specSection}>
            <Text style={styles.specLabel}>Select Specialization</Text>
            {specializations.map(s => (
              <TouchableOpacity key={s._id} onPress={() => f('specializationId', s._id)}
                style={[styles.specOption, form.specializationId === s._id && styles.specOptionActive]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.specName, form.specializationId === s._id && { color: COLORS.primary }]}>{s.name?.en}</Text>
                  <Text style={styles.specPrice}>${s.annualTuition?.toLocaleString()}/year</Text>
                </View>
                {form.specializationId === s._id && <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Documents */}
        <Text style={styles.sectionTitle}>📎 Documents Upload</Text>
        <View style={styles.docBox}>
          <TouchableOpacity onPress={pickDoc} style={styles.uploadBtn}>
            <Ionicons name="cloud-upload-outline" size={24} color={COLORS.primary} />
            <Text style={styles.uploadText}>Tap to upload documents</Text>
            <Text style={styles.uploadSub}>Passport, certificates, transcripts...</Text>
          </TouchableOpacity>
          {docs.map((d, i) => (
            <View key={i} style={styles.docItem}>
              <Ionicons name="document-outline" size={18} color={COLORS.primary} />
              <Text style={styles.docName} numberOfLines={1}>{d.name}</Text>
              <TouchableOpacity onPress={() => setDocs(prev => prev.filter((_, idx) => idx !== i))}>
                <Ionicons name="close-circle" size={18} color={COLORS.danger} />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <Button title="Submit Application 🚀" onPress={handleSubmit} loading={loading} style={{ marginTop: SPACING.lg, paddingVertical: 16 }} />
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  uniCard:        { backgroundColor: COLORS.primary, borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.xl },
  uniName:        { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.white },
  uniCity:        { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  sectionTitle:   { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md, marginTop: SPACING.sm },
  degreeRow:      { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  degreeBtn:      { flex: 1, paddingVertical: 10, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center' },
  degreeBtnActive:{ backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  degreeBtnText:  { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'capitalize' },
  specSection:    { marginBottom: SPACING.lg },
  specLabel:      { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.text, marginBottom: SPACING.sm },
  specOption:     { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.border, marginBottom: 8, backgroundColor: COLORS.white },
  specOptionActive:{ borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  specName:       { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.text },
  specPrice:      { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: '700', marginTop: 2 },
  docBox:         { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, overflow: 'hidden', ...SHADOW.sm, marginBottom: SPACING.md },
  uploadBtn:      { padding: SPACING.xl, alignItems: 'center', gap: 6, borderStyle: 'dashed', borderWidth: 2, borderColor: COLORS.border, borderRadius: RADIUS.xl, margin: SPACING.md },
  uploadText:     { fontSize: FONTS.sizes.md, fontWeight: '600', color: COLORS.primary },
  uploadSub:      { fontSize: FONTS.sizes.xs, color: COLORS.textLight },
  docItem:        { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: SPACING.lg, paddingVertical: 12, borderTopWidth: 1, borderTopColor: COLORS.border },
  docName:        { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.text },
});
