import React from 'react';
import { Modal, View, TouchableOpacity, StyleSheet, Text, ScrollView, Platform, Image } from 'react-native';
import { WebView } from 'react-native-webview';
import { LinearGradient } from 'expo-linear-gradient';

export const MovieTrailerModal = ({ 
  visible, movie, onClose, themeColor, onBook 
}: any) => {
  
  const renderVideo = () => {
    if (!movie?.trailerUrl) return <View style={styles.errorVideo}><Text style={{color:'#fff'}}>No Trailer Available</Text></View>;

    if (Platform.OS === 'web') {
      return (
        <iframe width="100%" height="240" src={movie.trailerUrl} frameBorder="0" allowFullScreen />
      );
    } else {
      return (
        <View style={{ height: 240 }}>
          <WebView source={{ uri: movie.trailerUrl }} style={{ flex: 1, backgroundColor: '#000' }} javaScriptEnabled={true} domStorageEnabled={true} />
        </View>
      );
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.videoContainer}>
            {renderVideo()}
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.detailsContent}>
            <Text style={[styles.movieTitle, { textShadowColor: themeColor, textShadowRadius: 10 }]}>{movie?.title?.toUpperCase()}</Text>
            
            <View style={styles.infoRow}>
              <View style={styles.ratingBadge}><Text style={styles.ratingText}>{movie?.rating}</Text></View>
              <Text style={styles.genreText}>{movie?.genre}</Text>
            </View>

            <Text style={styles.sectionLabel}>SYNOPSIS</Text>
            <Text style={styles.description}>{movie?.synopsis}</Text>

            {/* --- DYNAMIC CAST SECTION --- */}
            <Text style={styles.sectionLabel}>TOP CAST</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
              {movie?.cast?.map((actor: any, index: number) => (
                <View key={index} style={styles.castItem}>
                  <View style={[styles.castRing, { borderColor: themeColor }]}>
                    <Image source={{ uri: actor.img }} style={styles.castAvatar} />
                  </View>
                  <Text style={styles.castName} numberOfLines={2}>{actor.name}</Text>
                </View>
              ))}
            </ScrollView>

            <View style={styles.metaBox}>
              <Text style={styles.metaText}><Text style={styles.boldLabel}>Director: </Text>{movie?.director}</Text>
            </View>

            <View style={styles.divider} />

            <TouchableOpacity onPress={() => onBook(movie)} activeOpacity={0.8}>
              <LinearGradient colors={[themeColor, '#0055ff']} start={{x: 0, y: 0}} end={{x: 1, y: 0}} style={styles.bookBtn}>
                <Text style={styles.bookBtnText}>CONFIRM & BOOK NOW</Text>
              </LinearGradient>
            </TouchableOpacity>

          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  videoContainer: { width: '100%', backgroundColor: '#000' },
  errorVideo: { height: 240, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1e293b' },
  closeBtn: { position: 'absolute', top: 40, right: 20, backgroundColor: 'rgba(0,0,0,0.6)', width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  closeText: { color: '#fff', fontWeight: 'bold' },
  detailsContent: { padding: 20 },
  movieTitle: { color: '#fff', fontSize: 28, fontWeight: '900', marginBottom: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 12 },
  ratingBadge: { backgroundColor: '#334155', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  ratingText: { color: '#FFD700', fontSize: 10, fontWeight: 'bold' },
  genreText: { color: '#94a3b8', fontSize: 12 },
  sectionLabel: { color: '#475569', fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginBottom: 15, marginTop: 15 },
  description: { color: '#cbd5e1', fontSize: 14, lineHeight: 20, marginBottom: 15 },
  castItem: { marginRight: 15, alignItems: 'center', width: 70 },
  castRing: { width: 64, height: 64, borderRadius: 32, borderWidth: 2, padding: 2, marginBottom: 8 },
  castAvatar: { flex: 1, borderRadius: 30, backgroundColor: '#334155' },
  castName: { color: '#fff', fontSize: 9, fontWeight: 'bold', textAlign: 'center' },
  metaBox: { marginTop: 10 },
  metaText: { color: '#94a3b8', fontSize: 12, marginBottom: 4 },
  boldLabel: { color: '#fff', fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#1e293b', marginVertical: 20 },
  bookBtn: { marginTop: 30, padding: 18, borderRadius: 12, alignItems: 'center', marginBottom: 40 },
  bookBtnText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
});