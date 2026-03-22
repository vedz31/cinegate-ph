import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

interface Movie {
  title: string;
  image: string;
  rating: string;
}

interface MovieCardProps {
  movie: Movie;
  themeColor: string;
  onShare: (title: string) => void;
  onBook: (movie: Movie) => void;
  onOpenTrailer: () => void;
}

export const MovieCard = ({ 
  movie, 
  themeColor, 
  onShare, 
  onBook, 
  onOpenTrailer 
}: MovieCardProps) => (
  <View style={styles.movieCard}>
    <TouchableOpacity onPress={onOpenTrailer} style={styles.posterContainer}>
      <Image source={{ uri: movie.image }} style={styles.poster} />
      <View style={styles.playIcon}>
        <Text style={{fontSize: 20}}>▶️</Text>
      </View>
    </TouchableOpacity>
    
    <View style={styles.movieDetails}>
      <Text style={styles.movieTitle}>{movie.title}</Text>
      <Text style={styles.ratingText}>⭐ {movie.rating}</Text>
      
      <View style={styles.actionRow}>
        <TouchableOpacity 
          style={styles.shareBtn} 
          onPress={() => onShare(movie.title)}
        >
          <Text>🔗</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.bookBtn, { backgroundColor: themeColor }]} 
          onPress={() => onBook(movie)}
        >
          <Text style={styles.bookBtnText}>BOOK NOW</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  movieCard: { 
    flexDirection: 'row', 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    borderRadius: 20, 
    padding: 12, 
    marginBottom: 15 
  },
  posterContainer: { position: 'relative' },
  poster: { width: 90, height: 130, borderRadius: 15 },
  playIcon: { 
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    bottom: 0, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: 'rgba(0,0,0,0.2)', 
    borderRadius: 15 
  },
  movieDetails: { flex: 1, marginLeft: 15, justifyContent: 'center' },
  movieTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  ratingText: { color: '#94a3b8', fontSize: 12, marginVertical: 4 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  shareBtn: { backgroundColor: '#334155', padding: 10, borderRadius: 10 },
  bookBtn: { flex: 1, padding: 10, borderRadius: 10, alignItems: 'center' },
  bookBtnText: { color: '#fff', fontWeight: 'bold' }
});