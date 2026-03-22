import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface ExperienceToggleProps {
  experience: string;
  setExperience: (val: string) => void;
  themeColor: string;
}

export const ExperienceToggle = ({ 
  experience, 
  setExperience, 
  themeColor 
}: ExperienceToggleProps) => (
  <View style={styles.container}>
    <TouchableOpacity 
      onPress={() => setExperience('IMAX')}
      style={[styles.btn, experience === 'IMAX' && { backgroundColor: themeColor }]}
    >
      <Text style={[styles.btnText, experience === 'IMAX' && { color: '#000' }]}>IMAX</Text>
    </TouchableOpacity>
    
    <TouchableOpacity 
      onPress={() => setExperience('Director')}
      style={[styles.btn, experience === 'Director' && { backgroundColor: themeColor }]}
    >
      
      <Text style={[styles.btnText, experience === 'Director' && { color: '#000' }]}>
        DIRECTOR{'\''}S CLUB
      </Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  container: { 
    flexDirection: 'row', 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    borderRadius: 20, 
    padding: 6, 
    marginBottom: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)'
  },
  btn: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 15 },
  btnText: { color: '#64748b', fontWeight: '800', fontSize: 11, letterSpacing: 1 },
});