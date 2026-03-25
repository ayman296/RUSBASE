import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { COLORS, SPACING, FONTS, RADIUS } from '../../utils/theme';
import { Button, Input } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await login(form.email.trim().toLowerCase(), form.password);
    } catch (err) {
      Alert.alert('Login Failed', err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const f = (k, v) => { setForm(p => ({ ...p, [k]: v })); if (errors[k]) setErrors(p => ({ ...p, [k]: null })); };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.emoji}>🎓</Text>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to your account</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Input label="Email Address" value={form.email} onChangeText={v => f('email', v)}
            placeholder="your@email.com" keyboardType="email-address" autoCapitalize="none"
            error={errors.email} />
          <View>
            <Input label="Password" value={form.password} onChangeText={v => f('password', v)}
              placeholder="Your password" secureTextEntry={!showPass} error={errors.password} />
            <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.showPass}>
              <Text style={{ color: COLORS.primary, fontSize: FONTS.sizes.sm, fontWeight: '600' }}>
                {showPass ? 'Hide' : 'Show'}
              </Text>
            </TouchableOpacity>
          </View>

          <Button title="Sign In" onPress={handleLogin} loading={loading} style={styles.btnPrimary} />

          <View style={styles.divider}><View style={styles.divLine} /><Text style={styles.divText}>or</Text><View style={styles.divLine} /></View>

          <TouchableOpacity onPress={() => navigation.replace('Register')} style={styles.linkBtn}>
            <Text style={styles.linkText}>Don't have an account? <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Create one</Text></Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.replace('Onboarding')} style={{ marginTop: 8 }}>
            <Text style={[styles.linkText, { color: COLORS.textLight }]}>Continue as Guest (Browse only)</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: COLORS.white },
  content:    { padding: 28, paddingTop: 60, minHeight: '100%' },
  header:     { alignItems: 'center', marginBottom: 36 },
  emoji:      { fontSize: 56, marginBottom: 14 },
  title:      { fontSize: 26, fontWeight: '800', color: COLORS.text },
  subtitle:   { fontSize: 15, color: COLORS.textSecondary, marginTop: 6 },
  form:       { gap: 0 },
  showPass:   { position: 'absolute', right: 14, bottom: 26 },
  btnPrimary: { marginTop: 8, paddingVertical: 16 },
  divider:    { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 20 },
  divLine:    { flex: 1, height: 1, backgroundColor: COLORS.border },
  divText:    { color: COLORS.textLight, fontSize: FONTS.sizes.sm },
  linkBtn:    { alignItems: 'center', paddingVertical: 8 },
  linkText:   { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, textAlign: 'center' },
});
