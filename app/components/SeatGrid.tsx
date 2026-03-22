import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

interface SeatGridProps {
  soldSeats: string[];
  selectedSeats: string[]; // UPDATED: Changed from selectedSeat: string | null
  onSelectSeat: (seat: string) => void;
  themeColor: string;
  experience: string;
}

export const SeatGrid = ({ soldSeats, selectedSeats, onSelectSeat, themeColor, experience }: SeatGridProps) => {
  const isIMAX = experience === 'IMAX';
  
  const availableColor = isIMAX ? '#00A3FF' : '#FFD700'; 
  const soldColor = '#334155'; 

  const renderRows = (rowLabels: string[], startNum: number, endNum: number) => {
    return rowLabels.map((row) => (
      <View key={row} style={styles.row}>
        {Array.from({ length: endNum - startNum + 1 }, (_, i) => {
          const num = (startNum + i).toString().padStart(2, '0');
          const seatId = `${row}${num}`;
          const isSold = soldSeats.includes(seatId);
          // UPDATED: Check if this seatId is in our selection array
          const isSelected = selectedSeats.includes(seatId);

          return (
            <TouchableOpacity
              key={seatId}
              disabled={isSold}
              onPress={() => onSelectSeat(seatId)}
              style={[
                styles.seat,
                !isIMAX && styles.seatVIP,
                { borderColor: isSold ? soldColor : availableColor },
                isSelected && { 
                  backgroundColor: availableColor,
                  shadowColor: availableColor,
                  shadowOpacity: 1,
                  shadowRadius: 15,
                  elevation: 20,
                  borderColor: '#fff',
                  borderWidth: 2
                },
                isSold && styles.seatSold,
              ]}
            >
              <Text style={[
                styles.seatText, 
                { color: isSold ? '#64748b' : availableColor },
                isSelected && { color: '#000', fontWeight: '900' }
              ]}>
                {isSold ? '✕' : seatId}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    ));
  };

  return (
    <View style={styles.container}>
      <View style={styles.screenContainer}>
          <View style={[styles.screenLine, { backgroundColor: availableColor, shadowColor: availableColor }]} />
          <Text style={[styles.screenLabel, { color: availableColor }]}>SCREEN</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.theatreLayout}>
        <View style={styles.stadiumWrap}>
          {isIMAX ? (
            <>
              <View style={styles.section}>{renderRows(['A', 'B', 'C', 'D'], 11, 13)}</View>
              <View style={styles.aisle} />
              <View style={styles.section}>{renderRows(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J'], 4, 10)}</View>
              <View style={styles.aisle} />
              <View style={styles.section}>{renderRows(['A', 'B', 'C', 'D'], 1, 3)}</View>
            </>
          ) : (
            <>
              <View style={styles.section}>{renderRows(['A', 'B', 'C', 'D', 'E'], 5, 8)}</View>
              <View style={[styles.aisle, { width: 40 }]} /> 
              <View style={styles.section}>{renderRows(['A', 'B', 'C', 'D', 'E'], 1, 4)}</View>
            </>
          )}
        </View>
      </ScrollView>

      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, { borderColor: availableColor, backgroundColor: 'transparent' }]} />
          <Text style={styles.legendText}>Available</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, { backgroundColor: availableColor, borderColor: '#fff' }]} />
          <Text style={styles.legendText}>Selected</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, { backgroundColor: '#1e293b', borderColor: soldColor }]} />
          <Text style={styles.legendText}>Taken</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 30, alignItems: 'center' },
  screenContainer: { alignItems: 'center', marginBottom: 40, width: '100%' },
  screenLine: { width: '80%', height: 4, borderRadius: 20, shadowRadius: 10, shadowOpacity: 0.5, elevation: 10 },
  screenLabel: { fontSize: 10, marginTop: 8, letterSpacing: 8, fontWeight: '900' },
  theatreLayout: { paddingHorizontal: 20 },
  stadiumWrap: { flexDirection: 'row', alignItems: 'flex-start' },
  section: { flexDirection: 'column' },
  row: { flexDirection: 'row', marginBottom: 6 },
  aisle: { width: 15 },
  seat: { 
    width: 28, height: 28, backgroundColor: 'transparent', borderWidth: 1.5, 
    borderRadius: 6, margin: 2, justifyContent: 'center', alignItems: 'center' 
  },
  seatVIP: { width: 44, height: 36, margin: 4, borderRadius: 8 },
  seatSold: { backgroundColor: '#1e293b', borderWidth: 0 },
  seatText: { fontSize: 7, fontWeight: 'bold' },
  legendContainer: { flexDirection: 'row', gap: 20, marginTop: 30, padding: 15, backgroundColor: '#0f172a', borderRadius: 15 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendBox: { width: 14, height: 14, borderRadius: 4, borderWidth: 1.5 },
  legendText: { color: '#94a3b8', fontSize: 11, fontWeight: '600' },
});