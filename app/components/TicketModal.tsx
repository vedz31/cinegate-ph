import React from 'react';
import { Image, Modal, Share, StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 

interface TicketModalProps {
  visible: boolean;
  movie: any; 
  seat: string; 
  total: number;
  transId: string;
  onClose: () => void;
  onOpenAR: () => void; 
}

export const TicketModal = ({ visible, movie, seat, total, transId, onClose, onOpenAR }: TicketModalProps) => {
  
  const handleInvite = () => {
    Share.share({
      message: `Lods! Nag-book nako sa CineGate! Seats: ${seat}. Tara, nood tayo ng ${movie?.title}! 🎬🍿`
    });
  };

  return (
    <Modal visible={visible} animationType="fade" transparent={true}>
      <View style={styles.overlay}>
        <View style={styles.ticketWrapper}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <View style={styles.ticketContainer}>
              
              {/* TOP SECTION */}
              <View style={styles.ticketTop}>
                <Text style={styles.brand}>CINEGATE PREMIUM</Text>
                <Text style={styles.movieTitle}>{movie?.title?.toUpperCase()}</Text>
                <Text style={styles.experienceText}>{movie?.date} • {movie?.time}</Text>
              </View>

              {/* DIVIDER WITH HOLES */}
              <View style={styles.dividerBox}>
                <View style={styles.leftHole} />
                <View style={styles.dashedLine} />
                <View style={styles.rightHole} />
              </View>

              {/* BOTTOM SECTION */}
              <View style={styles.ticketBottom}>
                <View style={styles.detailsRow}>
                  <View style={styles.item}>
                    <Text style={styles.label}>SEATS</Text>
                    <Text numberOfLines={2} style={[styles.val, { fontSize: seat.length > 8 ? 16 : 20 }]}>
                      {seat || 'N/A'}
                    </Text>
                  </View>
                  <View style={styles.item}>
                    <Text style={styles.label}>TOTAL PAID</Text>
                    <Text style={styles.val}>₱{total}</Text>
                  </View>
                </View>

                <View style={styles.idSection}>
                  <Text style={styles.label}>TRANSACTION ID</Text>
                  <Text style={styles.transIdText}>{transId}</Text>
                </View>

                <View style={styles.qrBox}>
                  <Image 
                    source={{ uri: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=CINEGATE-${transId}` }} 
                    style={styles.qr} 
                  />
                  <Text style={styles.qrHint}>SCAN AT CINEMA DOOR</Text>
                </View>

                {/* --- AR FINDER BUTTON --- */}
                <TouchableOpacity 
                  style={styles.arButton} 
                  onPress={onOpenAR}
                >
                  <Ionicons name="scan-circle" size={24} color="#fff" />
                  <Text style={styles.arButtonText}>FIND MY SEAT (AR)</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.inviteBtn} onPress={handleInvite}>
                  <Text style={styles.inviteText}>👥 INVITE FRIENDS TO JOIN</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                  <Text style={styles.closeBtnText}>CLOSE & SAVE</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.9)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  ticketWrapper: {
    width: '85%',
    maxHeight: '85%', // Para hindi lumampas sa screen
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  ticketContainer: { 
    backgroundColor: '#fff', 
    borderRadius: 30, 
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  ticketTop: { 
    padding: 25, 
    backgroundColor: '#f8fafc', 
    alignItems: 'center' 
  },
  brand: { 
    fontWeight: '900', 
    color: '#00A3FF', 
    letterSpacing: 2, 
    fontSize: 11 
  },
  movieTitle: { 
    fontSize: 22, 
    fontWeight: '900', 
    marginTop: 10, 
    color: '#000', 
    textAlign: 'center' 
  },
  experienceText: { 
    color: '#64748b', 
    fontSize: 12, 
    marginTop: 5, 
    fontWeight: '700' 
  },
  dividerBox: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    height: 30 
  },
  leftHole: { 
    width: 30, 
    height: 30, 
    borderRadius: 15, 
    backgroundColor: '#000', 
    marginLeft: -15 
  },
  rightHole: { 
    width: 30, 
    height: 30, 
    borderRadius: 15, 
    backgroundColor: '#000', 
    marginRight: -15 
  },
  dashedLine: { 
    flex: 1, 
    height: 1, 
    borderStyle: 'dashed', 
    borderWidth: 1, 
    borderColor: '#cbd5e1', 
    marginHorizontal: 10 
  },
  ticketBottom: { 
    padding: 20 
  },
  detailsRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 15 
  },
  item: { 
    alignItems: 'center', 
    flex: 1 
  },
  label: { 
    color: '#94a3b8', 
    fontSize: 9, 
    fontWeight: 'bold', 
    letterSpacing: 1, 
    marginBottom: 5 
  },
  val: { 
    color: '#1e293b', 
    fontSize: 20, 
    fontWeight: '900', 
    textAlign: 'center' 
  },
  idSection: { 
    alignItems: 'center', 
    marginBottom: 15, 
    paddingBottom: 10, 
    borderBottomWidth: 1, 
    borderBottomColor: '#f1f5f9' 
  },
  transIdText: { 
    color: '#475569', 
    fontSize: 10, 
    fontWeight: 'bold' 
  },
  qrBox: { 
    alignSelf: 'center', 
    alignItems: 'center', 
    padding: 10, 
    backgroundColor: '#f8fafc', 
    borderRadius: 20 
  },
  qr: { 
    width: 100, 
    height: 100 
  },
  qrHint: { 
    color: '#94a3b8', 
    fontSize: 9, 
    fontWeight: 'bold', 
    marginTop: 8 
  },
  arButton: { 
    backgroundColor: '#00A3FF', 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 14, 
    borderRadius: 15, 
    marginTop: 20 
  },
  arButtonText: { 
    color: '#fff', 
    fontWeight: 'bold', 
    marginLeft: 8, 
    fontSize: 14 
  },
  inviteBtn: { 
    marginTop: 10, 
    borderWidth: 1, 
    borderColor: '#22c55e', 
    padding: 12, 
    borderRadius: 15, 
    alignItems: 'center' 
  },
  inviteText: { 
    color: '#22c55e', 
    fontWeight: 'bold', 
    fontSize: 12 
  },
  closeBtn: { 
    backgroundColor: '#0f172a', 
    padding: 16, 
    borderRadius: 15, 
    alignItems: 'center', 
    marginTop: 10 
  },
  closeBtnText: { 
    color: '#fff', 
    fontWeight: '900', 
    letterSpacing: 1.5 
  }
});