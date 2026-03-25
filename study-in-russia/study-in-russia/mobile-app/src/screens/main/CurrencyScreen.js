import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../../utils/theme';
import { Spinner } from '../../components/UI';
import { currencyAPI } from '../../api';

export default function CurrencyScreen() {
  const [rates, setRates] = useState(null);
  const [loading, setLoading] = useState(true);
  const [egpAmount, setEgpAmount] = useState('1000');
  const [usdAmount, setUsdAmount] = useState('100');

  useEffect(() => {
    currencyAPI.get().then(r => setRates(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.background }} contentContainerStyle={{ padding: SPACING.xl }}>
      {/* Rate Cards */}
      <View style={styles.rateRow}>
        <View style={[styles.rateCard, { backgroundColor: COLORS.primary }]}>
          <Text style={styles.rateLabel}>EGP → RUB</Text>
          <Text style={styles.rateValue}>{rates?.egpToRub}</Text>
          <Text style={styles.rateSmall}>1 Egyptian Pound</Text>
        </View>
        <View style={[styles.rateCard, { backgroundColor: '#10B981' }]}>
          <Text style={styles.rateLabel}>USD → RUB</Text>
          <Text style={styles.rateValue}>{rates?.usdToRub}</Text>
          <Text style={styles.rateSmall}>1 US Dollar</Text>
        </View>
      </View>

      {rates?.updatedAt && (
        <Text style={styles.updated}>Last updated: {new Date(rates.updatedAt).toLocaleDateString()}</Text>
      )}

      {/* EGP Calculator */}
      <View style={styles.calcCard}>
        <Text style={styles.calcTitle}>🇪🇬 EGP → RUB Calculator</Text>
        <View style={styles.calcRow}>
          <View style={styles.calcInput}>
            <Text style={styles.calcCurrency}>EGP</Text>
            <TextInput style={styles.calcTextInput} value={egpAmount} onChangeText={setEgpAmount} keyboardType="numeric" placeholder="0" />
          </View>
          <Text style={styles.calcArrow}>→</Text>
          <View style={[styles.calcInput, { backgroundColor: COLORS.primaryLight }]}>
            <Text style={[styles.calcCurrency, { color: COLORS.primary }]}>RUB</Text>
            <Text style={[styles.calcTextInput, { color: COLORS.primary, fontWeight: '800' }]}>
              {(Number(egpAmount) * (rates?.egpToRub || 0)).toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      {/* USD Calculator */}
      <View style={styles.calcCard}>
        <Text style={styles.calcTitle}>🇺🇸 USD → RUB Calculator</Text>
        <View style={styles.calcRow}>
          <View style={styles.calcInput}>
            <Text style={styles.calcCurrency}>USD</Text>
            <TextInput style={styles.calcTextInput} value={usdAmount} onChangeText={setUsdAmount} keyboardType="numeric" placeholder="0" />
          </View>
          <Text style={styles.calcArrow}>→</Text>
          <View style={[styles.calcInput, { backgroundColor: '#ECFDF5' }]}>
            <Text style={[styles.calcCurrency, { color: '#10B981' }]}>RUB</Text>
            <Text style={[styles.calcTextInput, { color: '#10B981', fontWeight: '800' }]}>
              {(Number(usdAmount) * (rates?.usdToRub || 0)).toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      {/* Quick Reference */}
      <View style={styles.refCard}>
        <Text style={styles.calcTitle}>📊 Quick Reference (USD)</Text>
        {[100, 500, 1000, 3000, 5000].map(v => (
          <View key={v} style={styles.refRow}>
            <Text style={styles.refUsd}>${v}</Text>
            <Text style={styles.refArrow}>→</Text>
            <Text style={styles.refRub}>{(v * (rates?.usdToRub || 0)).toFixed(0)} ₽</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rateRow:         { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.md },
  rateCard:        { flex: 1, borderRadius: RADIUS.xl, padding: SPACING.lg },
  rateLabel:       { color: 'rgba(255,255,255,0.75)', fontSize: FONTS.sizes.xs, fontWeight: '600', marginBottom: 4 },
  rateValue:       { color: COLORS.white, fontSize: FONTS.sizes.xxxl, fontWeight: '800' },
  rateSmall:       { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.sizes.xs, marginTop: 2 },
  updated:         { fontSize: FONTS.sizes.xs, color: COLORS.textLight, textAlign: 'center', marginBottom: SPACING.lg },
  calcCard:        { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.md, ...SHADOW.sm },
  calcTitle:       { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md },
  calcRow:         { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  calcInput:       { flex: 1, backgroundColor: COLORS.background, borderRadius: RADIUS.md, padding: SPACING.md },
  calcCurrency:    { fontSize: FONTS.sizes.xs, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 4 },
  calcTextInput:   { fontSize: FONTS.sizes.xl, fontWeight: '700', color: COLORS.text },
  calcArrow:       { fontSize: 20, color: COLORS.textLight },
  refCard:         { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, ...SHADOW.sm },
  refRow:          { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  refUsd:          { fontSize: FONTS.sizes.md, fontWeight: '600', color: COLORS.textSecondary, width: 60 },
  refArrow:        { fontSize: 16, color: COLORS.textLight, flex: 1, textAlign: 'center' },
  refRub:          { fontSize: FONTS.sizes.md, fontWeight: '800', color: COLORS.primary },
});
