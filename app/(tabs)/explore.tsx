import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function ExploreScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎥 Coming Soon to Create</Text>
      <Text style={styles.subtitle}>New movies and features are on the way!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#000', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  title: { 
    color: '#E50914', 
    fontSize: 22, 
    fontWeight: 'bold',
    marginBottom: 10
  },
  subtitle: { 
    color: '#fff', 
    fontSize: 16 
  },
});