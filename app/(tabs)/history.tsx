import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, Platform, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { useFocusEffect } from '@react-navigation/native';
import { ARWayfinderModal } from '../components/ARWayfinderModal'; // Siguraduhing tama ang path

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showAR, setShowAR] = useState(false);
  const [selectedSeatForAR, setSelectedSeatForAR] = useState("A1");

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const loadHistory = async () => {
    try {
      const data = await AsyncStorage.getItem('booking_history');
      if (data) setHistory(JSON.parse(data));
    } catch (e) {
      console.error(e);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const handleOpenAR = (seat: string) => {
    // Kunin lang ang unang seat kung marami (e.g., "A1, A2" -> "A1")
    const firstSeat = seat.split(',')[0].trim();
    setSelectedSeatForAR(firstSeat);
    setShowAR(true);
  };

  const renderBooking = ({ item }: { item: any }) => (
    <View style={styles.ticketContainer}>
      <View style={styles.ticketTop}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.movieTitle}>{item.movieTitle}</Text>
            <Text style={styles.dateText}>{item.date} • {item.time}</Text>
          </View>
          <View style={styles.priceBadge}>
            <Text style={styles.priceText}>₱{item.amount}</Text>
          </View>
        </View>
        <View style={styles.seatRow}>
          <Ionicons name="apps-outline" size={14} color="#94a3b8" />
          <Text style={styles.seatsLabel}> SEATS: </Text>
          <Text style={styles.seatsValue}>{item.seats}</Text>
        </View>
      </View>

      <View style={styles.separatorContainer}>
        <View style={styles.circleCutLeft} />
        <View style={styles.dashedLine} />
        <View style={styles.circleCutRight} />
      </View>

      <View style={styles.ticketBottom}>
        <View style={styles.qrContainer}>
          <QRCode value={item.id} size={55} color="white" backgroundColor="transparent" />
          <Text style={styles.scanText}>SCAN AT GATE</Text>
        </View>
        
        <View style={{ flex: 1, alignItems: 'flex-end', justifyContent: 'center' }}>
          <TouchableOpacity 
            style={styles.arButton} 
            onPress={() => handleOpenAR(item.seats)}
          >
            <Ionicons name="navigate-circle" size={18} color="#000" />
            <Text style={styles.arButtonText}>GUIDE ME</Text>
          </TouchableOpacity>
          <Text style={styles.idLabel}>ID: {item.id}</Text>
        </View>
      </View>

      {/* Experience Indicator Tag */}
      <View style={[styles.expTag, { backgroundColor: item.experience === 'IMAX' ? '#00A3FF' : '#FFD700' }]}>
          <Text style={styles.expTagText}>{item.experience}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0f172a', '#000']} style={StyleSheet.absoluteFill} />
      
      <View style={styles.headerContainer}>
        <Text style={styles.header}>My Tickets</Text>
        <Text style={styles.subHeader}>Real-time active bookings</Text>
      </View>
      
      {history.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="ticket-outline" size={80} color="#1e293b" />
          <Text style={styles.emptyText}>No active tickets found.</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item, index) => item.id + index}
          renderItem={renderBooking}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00A3FF" />}
        />
      )}

      <ARWayfinderModal 
        visible={showAR} 
        onClose={() => setShowAR(false)} 
        seatNumber={selectedSeatForAR} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerContainer: { paddingTop: 60, paddingHorizontal: 25, marginBottom: 10 },
  header: { fontSize: 32, fontWeight: '900', color: '#fff' },
  subHeader: { color: '#64748b', fontSize: 12, marginTop: 4 },
  ticketContainer: { marginBottom: 20, borderRadius: 20, overflow: 'hidden', position: 'relative' },
  ticketTop: { backgroundColor: '#1e293b', padding: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  movieTitle: { color: '#fff', fontSize: 20, fontWeight: '900' },
  dateText: { color: '#94a3b8', fontSize: 13, marginTop: 4 },
  priceBadge: { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  priceText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  seatRow: { flexDirection: 'row', alignItems: 'center', marginTop: 15 },
  seatsLabel: { color: '#64748b', fontSize: 11, fontWeight: 'bold' },
  seatsValue: { color: '#00A3FF', fontSize: 12, fontWeight: 'bold' },
  separatorContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e293b', height: 20 },
  circleCutLeft: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#000', marginLeft: -10 },
  circleCutRight: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#000', marginRight: -10 },
  dashedLine: { flex: 1, height: 1, borderStyle: 'dashed', borderWidth: 1, borderColor: '#334155' },
  ticketBottom: { backgroundColor: '#1e293b', padding: 20, flexDirection: 'row', justifyContent: 'space-between', borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  qrContainer: { alignItems: 'center', backgroundColor: '#fff', padding: 5, borderRadius: 8 },
  scanText: { color: '#000', fontSize: 7, marginTop: 4, fontWeight: 'bold' },
  arButton: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, marginBottom: 8 },
  arButtonText: { color: '#000', fontSize: 11, fontWeight: '900', marginLeft: 5 },
  idLabel: { color: '#475569', fontSize: 9 },
  expTag: { position: 'absolute', top: 0, right: 0, paddingHorizontal: 10, paddingVertical: 4, borderBottomLeftRadius: 10 },
  expTagText: { color: '#000', fontSize: 9, fontWeight: '900' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
  emptyText: { color: '#475569', fontSize: 16, marginTop: 15 }
});