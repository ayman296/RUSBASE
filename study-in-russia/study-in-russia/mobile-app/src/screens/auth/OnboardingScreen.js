import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, FlatList } from 'react-native';
import { COLORS, RADIUS } from '../../utils/theme';
import { Button } from '../../components/UI';

const { width } = Dimensions.get('window');

const SLIDES = [
  { id: '1', emoji: '🏛️', title: 'Top Russian Universities', desc: 'Explore 700+ internationally recognized universities with full details on programs, costs, and more.' },
  { id: '2', emoji: '🔍', title: 'Find Your Specialization', desc: 'Search any field of study and instantly see all universities offering it with sorted prices and rankings.' },
  { id: '3', emoji: '💬', title: 'Free Expert Consultation', desc: 'Chat directly with our admission consultant — completely free, right from the app.' },
  { id: '4', emoji: '📋', title: 'Track Your Application', desc: 'Submit your application and follow every step from submission to final acceptance.' },
];

export default function OnboardingScreen({ navigation }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const goNext = () => {
    if (currentIndex < SLIDES.length - 1) setCurrentIndex(currentIndex + 1);
    else navigation.replace('Login');
  };

  const slide = SLIDES[currentIndex];

  return (
    <View style={styles.container}>
      {/* Skip */}
      <TouchableOpacity onPress={() => navigation.replace('Login')} style={styles.skip}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      {/* Slide */}
      <View style={styles.slide}>
        <Text style={styles.emoji}>{slide.emoji}</Text>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.desc}>{slide.desc}</Text>
      </View>

      {/* Dots */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View key={i} style={[styles.dot, i === currentIndex && styles.dotActive]} />
        ))}
      </View>

      {/* Button */}
      <View style={styles.footer}>
        <Button
          title={currentIndex === SLIDES.length - 1 ? "Get Started" : "Next"}
          onPress={goNext}
          style={styles.btn}
        />
        {currentIndex === SLIDES.length - 1 && (
          <TouchableOpacity onPress={() => navigation.replace('Register')} style={{ marginTop: 14 }}>
            <Text style={{ textAlign: 'center', color: COLORS.primary, fontWeight: '600', fontSize: 15 }}>
              Create Account
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white, paddingHorizontal: 28 },
  skip:      { position: 'absolute', top: 56, right: 24, zIndex: 10 },
  skipText:  { color: COLORS.textSecondary, fontSize: 15, fontWeight: '600' },
  slide:     { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emoji:     { fontSize: 80, marginBottom: 28 },
  title:     { fontSize: 26, fontWeight: '800', color: COLORS.text, textAlign: 'center', lineHeight: 34, marginBottom: 14 },
  desc:      { fontSize: 16, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 24 },
  dots:      { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 28 },
  dot:       { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
  dotActive: { width: 24, backgroundColor: COLORS.primary },
  footer:    { paddingBottom: 48 },
  btn:       { paddingVertical: 16 },
});
