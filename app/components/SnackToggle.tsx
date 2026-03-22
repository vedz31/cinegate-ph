import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

interface SnackToggleProps {
  // Binago natin ang prop para tumanggap ng items list
  onUpdateTotal: (total: number, items: any[]) => void;
  themeColor: string;
}

const SNACKS = [
  { id: 'popcorn', name: 'Popcorn', price: 150, icon: '🍿' },
  { id: 'soda', name: 'Cold Soda', price: 100, icon: '🥤' },
  { id: 'nachos', name: 'Nachos', price: 120, icon: '🌮' },
  { id: 'hotdog', name: 'Hotdog', price: 90, icon: '🌭' },
];

export const SnackToggle = ({ onUpdateTotal, themeColor }: SnackToggleProps) => {
  const [counts, setCounts] = useState<{ [key: string]: number }>({
    popcorn: 0, soda: 0, nachos: 0, hotdog: 0
  });

  useEffect(() => {
    // 1. Compute Total Price
    const total = SNACKS.reduce((sum, snack) => sum + (counts[snack.id] * snack.price), 0);
    
    // 2. Create list ng snacks na may order (quantity > 0)
    const selectedItems = SNACKS.filter(s => counts[s.id] > 0).map(s => ({
      snackId: s.id,
      quantity: counts[s.id],
      name: s.name
    }));

    // 3. Ipadala pareho sa Main App
    onUpdateTotal(total, selectedItems);
  }, [counts]);

  const updateCount = (id: string, delta: number) => {
    setCounts(prev => ({
      ...prev,
      [id]: Math.max(0, prev[id] + delta)
    }));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>ADD SNACKS & DRINKS</Text>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
        {SNACKS.map((snack) => {
          const count = counts[snack.id];
          const isSelected = count > 0;

          return (
            <View key={snack.id} style={[styles.snackCard, isSelected && { borderColor: themeColor, backgroundColor: 'rgba(255,255,255,0.08)' }]}>
              <View style={styles.iconCircle}>
                <Text style={styles.iconText}>{snack.icon}</Text>
              </View>
              <Text style={styles.snackName}>{snack.name}</Text>
              <Text style={styles.snackPrice}>₱{snack.price}</Text>
              
              <View style={styles.counterBox}>
                <TouchableOpacity onPress={() => updateCount(snack.id, -1)} style={[styles.btn, isSelected && { borderColor: themeColor }]}>
                  <Text style={styles.btnText}>-</Text>
                </TouchableOpacity>
                
                <Text style={styles.countText}>{count}</Text>
                
                <TouchableOpacity onPress={() => updateCount(snack.id, 1)} style={[styles.btn, { backgroundColor: themeColor, borderColor: themeColor }]}>
                  <Text style={[styles.btnText, { color: '#000' }]}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginTop: 15, marginBottom: 10 },
  sectionTitle: { color: '#64748b', fontSize: 10, fontWeight: 'bold', letterSpacing: 2, marginBottom: 15, textAlign: 'center' },
  snackCard: { backgroundColor: '#1e293b', padding: 15, borderRadius: 20, marginRight: 15, alignItems: 'center', width: 130, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  iconCircle: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#334155', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  iconText: { fontSize: 24 },
  snackName: { color: '#fff', fontSize: 14, fontWeight: 'bold', textAlign: 'center' },
  snackPrice: { color: '#94a3b8', fontSize: 12, marginTop: 4, marginBottom: 15 },
  counterBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0f172a', borderRadius: 20, padding: 4 },
  btn: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#334155', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#475569' },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold', lineHeight: 20 },
  countText: { color: '#fff', width: 28, textAlign: 'center', fontWeight: 'bold', fontSize: 14 },
});