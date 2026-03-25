import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { COLORS, FONTS } from '../../utils/theme';
import { Button, Input } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', phone: '', nationality: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!form.password || form.password.length < 6) e.password = 'Password must be at least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await register({ fullName: form.fullName.trim(), email: form.email.trim().toLowerCase(), password: form.password, phone: form.phone, nationality: form.nationality, preferredLanguage: 'en' });
    } catch (err) {
      Alert.alert('Registration Failed', err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const f = (k, v) => { setForm(p => ({ ...p, [k]: v })); if (errors[k]) setErrors(p => ({ ...p, [k]: null })); };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.emoji}>✍️</Text>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join to apply to Russian universities</Text>
        </View>

        <Input label="Full Name *" value={form.fullName} onChangeText={v => f('fullName', v)} placeholder="Your full name" error={errors.fullName} />
        <Input label="Email *" value={form.email} onChangeText={v => f('email', v)} placeholder="your@email.com" keyboardType="email-address" autoCapitalize="none" error={errors.email} />
        <Input label="Password *" value={form.password} onChangeText={v => f('password', v)} placeholder="At least 6 characters" secureTextEntry error={errors.password} />
        <Input label="Phone Number" value={form.phone} onChangeText={v => f('phone', v)} placeholder="+20 1234 567890" keyboardType="phone-pad" />
        <Input label="Nationality" value={form.nationality} onChangeText={v => f('nationality', v)} placeholder="e.g. Egyptian" />

        <Button title="Create Account" onPress={handleRegister} loading={loading} style={{ marginTop: 8, paddingVertical: 16 }} />

        <TouchableOpacity onPress={() => navigation.replace('Login')} style={{ alignItems: 'center', marginTop: 20, paddingVertical: 8 }}>
          <Text style={{ fontSize: FONTS.sizes.sm, color: COLORS.textSecondary }}>
            Already have an account? <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  content:   { padding: 28, paddingTop: 60, paddingBottom: 40 },
  header:    { alignItems: 'center', marginBottom: 32 },
  emoji:     { fontSize: 56, marginBottom: 14 },
  title:     { fontSize: 26, fontWeight: '800', color: COLORS.text },
  subtitle:  { fontSize: 15, color: COLORS.textSecondary, marginTop: 6, textAlign: 'center' },
});
