import React, { useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';

export const ARWayfinderModal = ({ visible, onClose, seatNumber }: any) => {
  const [permission, requestPermission] = useCameraPermissions();

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <Modal visible={visible}>
        <View style={styles.permissionContainer}>
          <Text>We need your camera permission to show the AR Wayfinder.</Text>
          <TouchableOpacity onPress={requestPermission} style={styles.btn}><Text>Grant Permission</Text></TouchableOpacity>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.container}>
        <CameraView style={StyleSheet.absoluteFill} facing="back" />
        
        {/* AR OVERLAY - Eto yung makikita ng panelist */}
        <View style={styles.overlay}>
          <View style={styles.guidanceBox}>
            <Ionicons name="arrow-up-circle" size={50} color="#00A3FF" />
            <Text style={styles.guidanceText}>Walk 5 steps forward then turn left</Text>
            <Text style={styles.targetSeat}>Target: Row {seatNumber.charAt(0)} - Seat {seatNumber.substring(1)}</Text>
          </View>

          {/* Simulated Floating Marker */}
          <View style={styles.floatingMarker}>
            <View style={styles.ping} />
            <Text style={styles.markerText}>YOUR SEAT {seatNumber}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <Ionicons name="close-circle" size={50} color="#fff" />
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.2)' },
  guidanceBox: { position: 'absolute', top: 60, backgroundColor: 'rgba(0,0,0,0.8)', padding: 20, borderRadius: 20, alignItems: 'center', width: '80%' },
  guidanceText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  targetSeat: { color: '#00A3FF', fontSize: 14, marginTop: 5 },
  floatingMarker: { alignItems: 'center' },
  ping: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#00A3FF', borderWidth: 3, borderColor: '#fff' },
  markerText: { color: '#fff', fontWeight: '900', backgroundColor: '#00A3FF', padding: 5, borderRadius: 5, marginTop: 5 },
  closeBtn: { position: 'absolute', bottom: 50, alignSelf: 'center' },
  permissionContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  btn: { backgroundColor: '#00A3FF', padding: 15, borderRadius: 10, marginTop: 10 }
});