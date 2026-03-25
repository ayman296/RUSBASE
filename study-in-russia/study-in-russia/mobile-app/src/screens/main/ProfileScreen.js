import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../utils/theme';
import { Button, Input } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../api';

export default function ProfileScreen({ navigation }) {
  const { user, logout, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName: user?.fullName || '', phone: user?.phone || '', nationality: user?.nationality || '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await authAPI.updateProfile(form);
      updateUser(form);
      setEditing(false);
      Alert.alert('✅', 'Profile updated successfully');
    } catch {
      Alert.alert('Error', 'Failed to update profile');
    }
    setSaving(false);
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout }
    ]);
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.guestContainer}>
        <Text style={styles.guestEmoji}>👤</Text>
        <Text style={styles.guestTitle}>Not signed in</Text>
        <Text style={styles.guestSub}>Sign in to manage your profile and applications</Text>
        <Button title="Sign In" onPress={() => navigation.navigate('Login')} style={{ marginTop: 24 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView contentContainerStyle={{ padding: SPACING.xl }}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.fullName?.[0] || '?'}</Text>
          </View>
          <Text style={styles.name}>{user.fullName}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>

        {/* Info Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Personal Information</Text>
            <TouchableOpacity onPress={() => setEditing(!editing)}>
              <Text style={{ color: COLORS.primary, fontWeight: '600', fontSize: FONTS.sizes.sm }}>
                {editing ? 'Cancel' : 'Edit'}
              </Text>
            </TouchableOpacity>
          </View>

          {editing ? (
            <View>
              <Input label="Full Name" value={form.fullName} onChangeText={v => setForm(p => ({ ...p, fullName: v }))} />
              <Input label="Phone" value={form.phone} onChangeText={v => setForm(p => ({ ...p, phone: v }))} keyboardType="phone-pad" />
              <Input label="Nationality" value={form.nationality} onChangeText={v => setForm(p => ({ ...p, nationality: v }))} />
              <Button title="Save Changes" onPress={handleSave} loading={saving} size="sm" style={{ marginTop: 4 }} />
            </View>
          ) : (
            [
              ['Full Name', user.fullName || '—'],
              ['Email', user.email || '—'],
              ['Phone', user.phone || '—'],
              ['Nationality', user.nationality || '—'],
            ].map(([label, val]) => (
              <View key={label} style={styles.infoRow}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{val}</Text>
              </View>
            ))
          )}
        </View>

        {/* Quick Links */}
        <View style={styles.card}>
          {[
            { icon: 'document-text-outline', label: 'My Applications', onPress: () => navigation.navigate('AppsTab') },
            { icon: 'chatbubble-outline',    label: 'Chat with Consultant', onPress: () => navigation.navigate('ChatTab') },
            { icon: 'school-outline',        label: 'Browse Universities', onPress: () => navigation.navigate('HomeTab') },
            { icon: 'document-outline',      label: 'Required Documents', onPress: () => navigation.navigate('Documents') },
          ].map(({ icon, label, onPress }, i, arr) => (
            <TouchableOpacity key={label} onPress={onPress} style={[styles.menuItem, i < arr.length - 1 && styles.menuItemBorder]}>
              <View style={styles.menuIconBox}>
                <Ionicons name={icon} size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.menuLabel}>{label}</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textLight} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Study in Russia v1.0.0</Text>
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  guestContainer: { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxxl },
  guestEmoji:     { fontSize: 64, marginBottom: SPACING.lg },
  guestTitle:     { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.text },
  guestSub:       { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, textAlign: 'center', marginTop: 8, lineHeight: 22 },
  avatarSection:  { alignItems: 'center', marginBottom: SPACING.xl },
  avatar:         { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md },
  avatarText:     { fontSize: 36, color: COLORS.white, fontWeight: '800' },
  name:           { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.text },
  email:          { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 4 },
  card:           { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.md, ...SHADOW.sm },
  cardHeader:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  cardTitle:      { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text },
  infoRow:        { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  infoLabel:      { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  infoValue:      { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.text },
  menuItem:       { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: SPACING.md },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  menuIconBox:    { width: 36, height: 36, borderRadius: RADIUS.md, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  menuLabel:      { flex: 1, fontSize: FONTS.sizes.md, color: COLORS.text, fontWeight: '500' },
  logoutBtn:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#FEF2F2', borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.md },
  logoutText:     { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.danger },
  version:        { textAlign: 'center', fontSize: FONTS.sizes.xs, color: COLORS.textLight, marginTop: 8 },
});
