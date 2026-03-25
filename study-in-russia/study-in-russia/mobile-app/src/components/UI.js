import React from 'react';
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  TextInput, StyleSheet, Image
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOW } from '../utils/theme';

// ─── Button ──────────────────────────────────────────────────────────────────
export const Button = ({ onPress, title, loading, disabled, variant = 'primary', size = 'md', style, leftIcon }) => {
  const isOutline = variant === 'outline';
  const isDanger  = variant === 'danger';
  const isGhost   = variant === 'ghost';
  const bg = isOutline || isGhost ? 'transparent' : isDanger ? COLORS.danger : COLORS.primary;
  const textColor = isOutline ? COLORS.primary : isGhost ? COLORS.textSecondary : COLORS.white;
  const border = isOutline ? { borderWidth: 1.5, borderColor: COLORS.primary } : {};
  const padV = size === 'sm' ? 8 : size === 'lg' ? 16 : 13;
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[{ backgroundColor: bg, borderRadius: RADIUS.md, paddingVertical: padV, paddingHorizontal: SPACING.xl, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, opacity: disabled ? 0.5 : 1 }, border, style]}
    >
      {loading ? <ActivityIndicator size="small" color={textColor} /> : (
        <>
          {leftIcon}
          <Text style={{ color: textColor, fontSize: size === 'sm' ? FONTS.sizes.sm : FONTS.sizes.md, fontWeight: '600' }}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

// ─── Input ───────────────────────────────────────────────────────────────────
export const Input = ({ label, error, style, inputStyle, ...props }) => (
  <View style={[{ marginBottom: SPACING.md }, style]}>
    {label && <Text style={{ fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.text, marginBottom: 6 }}>{label}</Text>}
    <TextInput
      style={[{
        borderWidth: 1.5,
        borderColor: error ? COLORS.danger : COLORS.border,
        borderRadius: RADIUS.md,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.md,
        fontSize: FONTS.sizes.md,
        color: COLORS.text,
        backgroundColor: COLORS.white,
      }, inputStyle]}
      placeholderTextColor={COLORS.textLight}
      {...props}
    />
    {error ? <Text style={{ fontSize: FONTS.sizes.xs, color: COLORS.danger, marginTop: 4 }}>{error}</Text> : null}
  </View>
);

// ─── Card ─────────────────────────────────────────────────────────────────────
export const Card = ({ children, style, onPress }) => {
  const cardStyle = [{ backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.lg, ...SHADOW.sm, marginBottom: SPACING.md }, style];
  if (onPress) return <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={cardStyle}>{children}</TouchableOpacity>;
  return <View style={cardStyle}>{children}</View>;
};

// ─── Badge ───────────────────────────────────────────────────────────────────
export const Badge = ({ label, color = COLORS.primary, bg, style }) => (
  <View style={[{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: RADIUS.full, backgroundColor: bg || color + '22' }, style]}>
    <Text style={{ fontSize: FONTS.sizes.xs, fontWeight: '600', color }}>{label}</Text>
  </View>
);

// ─── Section Header ──────────────────────────────────────────────────────────
export const SectionHeader = ({ title, action, onAction }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.md }}>
    <Text style={{ fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.text }}>{title}</Text>
    {action && <TouchableOpacity onPress={onAction}><Text style={{ fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: '600' }}>{action}</Text></TouchableOpacity>}
  </View>
);

// ─── Spinner ─────────────────────────────────────────────────────────────────
export const Spinner = ({ color = COLORS.primary, size = 'large' }) => (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxxl }}>
    <ActivityIndicator size={size} color={color} />
  </View>
);

// ─── Empty State ──────────────────────────────────────────────────────────────
export const EmptyState = ({ icon, title, description, action }) => (
  <View style={{ alignItems: 'center', justifyContent: 'center', padding: SPACING.xxxl, gap: 12 }}>
    <Text style={{ fontSize: 48 }}>{icon || '📭'}</Text>
    <Text style={{ fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.text, textAlign: 'center' }}>{title}</Text>
    {description && <Text style={{ fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 }}>{description}</Text>}
    {action}
  </View>
);

// ─── University Card ─────────────────────────────────────────────────────────
export const UniversityCard = ({ university, onPress }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.92} style={{
    backgroundColor: COLORS.card, borderRadius: RADIUS.xl, overflow: 'hidden',
    marginBottom: SPACING.md, ...SHADOW.md
  }}>
    {university.coverPhoto
      ? <Image source={{ uri: university.coverPhoto }} style={{ width: '100%', height: 140 }} resizeMode="cover" />
      : <View style={{ width: '100%', height: 100, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 36 }}>🏛️</Text>
        </View>
    }
    <View style={{ padding: SPACING.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text, flex: 1, marginRight: 8 }}>
          {university.name?.en || university.name?.ar}
        </Text>
        {university.ranking && (
          <Badge label={`#${university.ranking}`} color={COLORS.primary} />
        )}
      </View>
      <Text style={{ fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 4 }}>
        📍 {university.city?.name?.en || 'Russia'}
      </Text>
      {university.specializations?.length > 0 && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: SPACING.sm, gap: 8 }}>
          <Text style={{ fontSize: FONTS.sizes.xs, color: COLORS.textLight }}>
            📚 {university.specializations.length} specializations
          </Text>
          <Text style={{ fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: '600' }}>
            from ${Math.min(...university.specializations.map(s => s.annualTuition)).toLocaleString()}/yr
          </Text>
        </View>
      )}
    </View>
  </TouchableOpacity>
);

// ─── Status Badge ─────────────────────────────────────────────────────────────
export const StatusBadge = ({ status }) => {
  const { STATUS_STYLES } = require('../utils/theme');
  const style = STATUS_STYLES[status] || { bg: '#F1F5F9', text: '#475569', label: status };
  return (
    <View style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: RADIUS.full, backgroundColor: style.bg }}>
      <Text style={{ fontSize: FONTS.sizes.xs, fontWeight: '700', color: style.text }}>{style.label}</Text>
    </View>
  );
};
