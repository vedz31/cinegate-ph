import React, { useState } from 'react';
import { 
  View, 
  Text, 
  Modal, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  Image,
  TextInput,
  Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // Siguraduhin na may expo icons ka

interface GCashModalProps {
  visible: boolean;
  onClose: () => void;
  amount: number; 
  onSuccess: () => void; 
  userEmail?: string;
  userName?: string;
  movieTitle?: string;
  selectedSeats?: string;
}

export default function GCashModal({ 
  visible, 
  onClose, 
  amount, 
  onSuccess,
  userEmail = "Customer",
  userName = "Guest",
  movieTitle = "Movie Ticket",
  selectedSeats = "N/A" 
}: GCashModalProps) {
  
  // States para sa flow ng payment
  const [status, setStatus] = useState<'idle' | 'loading' | 'otp_verify' | 'success'>('idle');
  const [otpInput, setOtpInput] = useState('');
  const [transactionId] = useState(`TXN-${Math.floor(100000 + Math.random() * 900000)}-CG`);

  const API_URL = 'http://192.168.100.24:5000'; // Iyong Server IP

  // STEP 1: Pagpindot ng "I have paid", mag-sesend ng OTP sa email
  const handleIHavePaid = async () => {
    setStatus('loading');
    try {
      const response = await fetch(`${API_URL}/payment/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail }),
      });

      if (response.ok) {
        setStatus('otp_verify');
      } else {
        Alert.alert("Error", "Failed to send OTP. Please try again.");
        setStatus('idle');
      }
    } catch (error) {
      console.error("❌ Network Error:", error);
      Alert.alert("Connection Error", "Hindi maabot ang server.");
      setStatus('idle');
    }
  };

  // STEP 2: Pag-verify ng OTP at pag-book ng ticket
  const handleVerifyOTP = async () => {
    if (otpInput.length < 6) {
      Alert.alert("Invalid", "Please enter the 6-digit code.");
      return;
    }

    setStatus('loading');
    try {
      // 1. Verify OTP muna
      const verifyRes = await fetch(`${API_URL}/payment/verify-and-book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, otp: otpInput }),
      });

      const verifyData = await verifyRes.json();

      if (verifyData.success) {
        // 2. Kung tama ang OTP, i-trigger ang Booking Email
        await fetch(`${API_URL}/book-ticket`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: userEmail,
            fullname: userName,
            movieTitle: movieTitle,
            seats: selectedSeats,
            totalPrice: amount,
            transactionId: transactionId
          }),
        });

        setStatus('success');
        setTimeout(() => {
          onSuccess(); // Balik sa main screen or ticket view
          resetModal();
        }, 2000);
      } else {
        Alert.alert("Mali ang Code", "Hindi tugma ang OTP na nilagay mo.");
        setStatus('otp_verify');
      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong during verification.");
      setStatus('otp_verify');
    }
  };

  const resetModal = () => {
    setStatus('idle');
    setOtpInput('');
  };

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          
          {/* --- SUCCESS STATE --- */}
          {status === 'success' ? (
            <View style={styles.centerContent}>
              <View style={styles.successCircle}>
                <Ionicons name="checkmark" size={50} color="#FFF" />
              </View>
              <Text style={styles.statusTitle}>Payment Verified!</Text>
              <Text style={styles.statusSub}>Sending your e-ticket to your email...</Text>
            </View>
          ) : 

          /* --- OTP VERIFY STATE --- */
          status === 'otp_verify' ? (
            <View style={styles.fullWidth}>
              <Text style={styles.statusTitle}>Security Check</Text>
              <Text style={styles.instruction}>
                Enter the 6-digit code sent to:{"\n"}
                <Text style={{fontWeight: 'bold', color: '#007BFF'}}>{userEmail}</Text>
              </Text>
              
              <TextInput 
                style={styles.otpInput}
                placeholder="000000"
                keyboardType="numeric"
                maxLength={6}
                value={otpInput}
                onChangeText={setOtpInput}
                autoFocus
              />

              <TouchableOpacity style={styles.confirmButton} onPress={handleVerifyOTP}>
                <Text style={styles.confirmButtonText}>VERIFY & CONFIRM</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cancelButton} onPress={() => setStatus('idle')}>
                <Text style={styles.cancelButtonText}>Back to QR Code</Text>
              </TouchableOpacity>
            </View>
          ) : 

          /* --- LOADING STATE --- */
          status === 'loading' ? (
            <View style={styles.centerContent}>
              <ActivityIndicator size="large" color="#007BFF" />
              <Text style={styles.loadingText}>Processing...</Text>
            </View>
          ) : (

          /* --- IDLE STATE (QR CODE) --- */
          <>
            <Text style={styles.gcashHeader}>GCash</Text>
            <Text style={styles.merchantName}>CINEGATE PH/MNL</Text>
            <Text style={styles.refNumber}>Ref: {transactionId}</Text>

            <Text style={styles.amountLabel}>Amount to Pay</Text>
            <Text style={styles.amountValue}>₱{amount}.00</Text>

            <View style={styles.qrContainer}>
              <Image 
                source={{ uri: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${transactionId}` }} 
                style={styles.qrCode} 
              />
            </View>
            
            <Text style={styles.instruction}>
              Please scan the QR code and pay the exact amount before clicking the button below.
            </Text>

            <TouchableOpacity style={styles.confirmButton} onPress={handleIHavePaid}>
              <Text style={styles.confirmButtonText}>I HAVE PAID</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </>
          )}

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.8)', justifyContent: 'center', alignItems: 'center' },
  modalContainer: { width: 320, backgroundColor: '#FFFFFF', borderRadius: 20, padding: 24, alignItems: 'center' },
  fullWidth: { width: '100%', alignItems: 'center' },
  centerContent: { alignItems: 'center', paddingVertical: 20 },
  gcashHeader: { fontSize: 26, fontWeight: 'bold', color: '#007BFF', marginBottom: 4 },
  merchantName: { fontSize: 13, color: '#666', fontWeight: '600' },
  refNumber: { fontSize: 10, color: '#999', marginBottom: 15 },
  amountLabel: { fontSize: 14, color: '#333' },
  amountValue: { fontSize: 36, fontWeight: 'bold', color: '#000', marginBottom: 20 },
  qrContainer: { padding: 10, borderWidth: 1, borderColor: '#EEE', borderRadius: 12, marginBottom: 16, backgroundColor: '#FFF' },
  qrCode: { width: 150, height: 150 },
  instruction: { fontSize: 12, color: '#666', textAlign: 'center', marginBottom: 20, lineHeight: 18 },
  otpInput: { 
    width: '100%', backgroundColor: '#F8FAFC', borderRadius: 12, padding: 15, textAlign: 'center', 
    fontSize: 30, fontWeight: 'bold', letterSpacing: 10, color: '#007BFF', borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 20 
  },
  confirmButton: { width: '100%', backgroundColor: '#007BFF', paddingVertical: 15, borderRadius: 10, alignItems: 'center' },
  confirmButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  cancelButton: { width: '100%', marginTop: 15, alignItems: 'center' },
  cancelButtonText: { color: '#94A3B8', fontSize: 14, fontWeight: '600' },
  loadingText: { marginTop: 15, color: '#007BFF', fontWeight: '600' },
  statusTitle: { fontSize: 20, fontWeight: 'bold', color: '#1E293B', marginTop: 10 },
  statusSub: { fontSize: 13, color: '#64748B', textAlign: 'center', marginTop: 5 },
  successCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#22C55E', justifyContent: 'center', alignItems: 'center' }
});