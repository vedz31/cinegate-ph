import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View, Alert, Platform, Modal, ActivityIndicator, TouchableOpacity, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useRouter } from 'expo-router';

// COMPONENTS
import { ExperienceToggle } from '../components/ExperienceToggle';
import { MovieCard } from '../components/MovieCard';
import { SeatGrid } from '../components/SeatGrid';
import { SnackToggle } from '../components/SnackToggle';
import { TicketModal } from '../components/TicketModal';
import { MovieTrailerModal } from '../components/MovieTrailerModal';
import { LoginScreen } from '../components/LoginScreen';
import { CineBot } from '../components/CineBot'; 
import { ProfileModal } from '../components/ProfileModal'; 
import { ARWayfinderModal } from '../components/ARWayfinderModal';

const API_URL = Platform.OS === 'web' ? 'http://localhost:5000' : 'http://192.168.100.24:5000';

// --- GCASH MODAL (UPDATED TO SEND SNACKS) ---
const GCashModal = ({ visible, amount, onPaymentSuccess, onClose, transId, userEmail, bookedMovie, selectedSeats, snacksOrdered }: any) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'otp_verify' | 'success'>('idle');
  const [otpInput, setOtpInput] = useState('');

  const handleIHavePaid = async () => {
    setStatus('loading');
    try {
      await axios.post(`${API_URL}/payment/send-otp`, { email: userEmail });
      setStatus('otp_verify');
    } catch (error) {
      Alert.alert("Error", "Failed to send OTP. Check your server.");
      setStatus('idle');
    }
  };

  const handleVerifyOTP = async () => {
    if (otpInput.length < 6) {
      Alert.alert("Invalid", "Please enter the 6-digit code.");
      return;
    }
    setStatus('loading');
    try {
      const response = await axios.post(`${API_URL}/payment/verify-and-book`, {
        email: userEmail,
        otp: otpInput
      });

      if (response.data.success) {
        // SAVE TO MYSQL DATABASE (NOW WITH SNACKS!)
        await axios.post(`${API_URL}/book-ticket`, {
          email: userEmail,
          fullname: "Customer", 
          movieTitle: bookedMovie.title,
          seats: selectedSeats,
          totalPrice: amount,
          snacksOrdered: snacksOrdered // <--- Dito papasok ang listahan ng snacks para mabawasan ang inventory
        });

        setStatus('success');
        setTimeout(() => {
          onPaymentSuccess();
          setStatus('idle');
          setOtpInput('');
        }, 1500);
      }
    } catch (error) {
      console.error("Payment/Booking Error:", error);
      Alert.alert("Error", "Hindi ma-verify ang payment.");
      setStatus('otp_verify');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.compactGcashBox}>
          {status === 'success' ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: '#22c55e', justifyContent: 'center', alignItems: 'center', marginBottom: 15 }}>
                <Ionicons name="checkmark" size={40} color="#fff" />
              </View>
              <Text style={{ fontSize: 18, fontWeight: '800', color: '#1e293b' }}>Payment Verified!</Text>
              <Text style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Booking Confirmed. 🍿</Text>
            </View>
          ) : status === 'otp_verify' ? (
            <View style={{ padding: 25, alignItems: 'center' }}>
                <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#1e293b' }}>Security Verification</Text>
                <Text style={{ fontSize: 11, color: '#64748b', textAlign: 'center', marginVertical: 10 }}>
                  Enter the 6-digit code sent to:{"\n"}<Text style={{fontWeight: 'bold'}}>{userEmail}</Text>
                </Text>
                <TextInput 
                  style={styles.otpInputStyle}
                  placeholder="000000"
                  keyboardType="numeric"
                  maxLength={6}
                  value={otpInput}
                  onChangeText={setOtpInput}
                />
                <TouchableOpacity onPress={handleVerifyOTP} style={[styles.payBtn, { marginTop: 20 }]}>
                   <Text style={styles.payBtnText}>VERIFY & PAY</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setStatus('idle')} style={{ marginTop: 15 }}>
                   <Text style={{ color: '#94a3b8', fontSize: 11 }}>Back to QR Code</Text>
                </TouchableOpacity>
            </View>
          ) : (
            <View>
              <View style={styles.gcashHeader}><Text style={styles.gcashLogo}>GCash</Text></View>
              <View style={styles.gcashBody}>
                <Text style={styles.merchantLabel}>CINEGATE PHINMA</Text>
                <Text style={styles.refLabel}>Ref: {transId}</Text>
                <View style={styles.amountContainer}>
                  <Text style={styles.amountLabel}>Amount to Pay</Text>
                  <Text style={styles.amountValue}>₱{amount.toFixed(2)}</Text>
                </View>
                <View style={styles.qrPlaceholder}>
                  <Image source={{ uri: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=' + transId }} style={{ width: 130, height: 130 }} />
                </View>
                <Text style={styles.qrSubtext}>Scan the QR code gamit ang GCash App.</Text>
                <View style={styles.separator} />
                {status === 'loading' ? (
                  <ActivityIndicator size="small" color="#007dff" />
                ) : (
                  <View style={{ width: '100%' }}>
                    <TouchableOpacity onPress={handleIHavePaid} style={styles.payBtn}><Text style={styles.payBtnText}>I HAVE PAID</Text></TouchableOpacity>
                    <TouchableOpacity onPress={onClose} style={styles.cancelBtn}><Text style={styles.cancelBtnText}>CANCEL</Text></TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const generateAvailableDates = () => {
  const dates = [];
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() + i);
    const dayName = i === 0 ? 'Today' : i === 1 ? 'Tom' : nextDate.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = nextDate.getDate();
    const fullDate = nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    dates.push({ dayName, dayNum, fullDate });
  }
  return dates;
};

const AVAILABLE_DATES = generateAvailableDates();
const AVAILABLE_TIMES = ['11:00 AM', '1:30 PM', '4:00 PM', '7:00 PM', '9:30 PM'];

interface Movie {
  id: number; title: string; time: string; rating: string; trending: boolean;
  image: string; trailerUrl: string; synopsis: string; genre: string; director: string;
  cast: { name: string, img: string }[]; 
}

export default function CinemaApp() {
  const router = useRouter(); 
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [showProfile, setShowProfile] = useState<boolean>(false); 
  const [userEmail, setUserEmail] = useState<string>('');
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [experience, setExperience] = useState<string>('IMAX');
  
  // SNACKS STATES
  const [snackTotal, setSnackTotal] = useState<number>(0);
  const [selectedSnacksList, setSelectedSnacksList] = useState<any[]>([]); // <--- TRACK LIST NG SNACKS

  const [showGCash, setShowGCash] = useState<boolean>(false);
  const [showTicket, setShowTicket] = useState<boolean>(false);
  const [transactionId, setTransactionId] = useState<string>('');
  const [bookedMovie, setBookedMovie] = useState<any | null>(null);
  const [showTrailer, setShowTrailer] = useState<boolean>(false);
  const [activeMovie, setActiveMovie] = useState<Movie | null>(null);
  const [showBot, setShowBot] = useState<boolean>(false); 
  const [showAR, setShowAR] = useState<boolean>(false); 

  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    checkStoredUser(); 
    return () => clearInterval(timer);
  }, []);

  const checkStoredUser = async () => {
    const storedEmail = await AsyncStorage.getItem('user_email');
    if (storedEmail) {
      setUserEmail(storedEmail);
      setIsLoggedIn(true);
    }
  };

  const [selectedDate, setSelectedDate] = useState(AVAILABLE_DATES[0].fullDate);
  const [selectedTime, setSelectedTime] = useState(AVAILABLE_TIMES[0]);
  const [bookingsDB, setBookingsDB] = useState<Record<string, string[]>>({});

  const currentKey = `${experience}_${selectedDate}_${selectedTime}`;
  const currentSoldSeats = bookingsDB[currentKey] || [];

  const themeColor = experience === 'IMAX' ? '#00A3FF' : '#FFD700';
  const basePrice = experience === 'IMAX' ? 450 : 800;
  const totalPrice = (basePrice * selectedSeats.length) + snackTotal;

  const handleSeatSelect = (seatId: string) => {
    if (currentSoldSeats.includes(seatId)) return;
    setSelectedSeats((prev) => prev.includes(seatId) ? prev.filter(s => s !== seatId) : [...prev, seatId]);
  };

  const handlePaymentSuccess = async () => {
    const newBookingEntry = {
      id: transactionId,
      movieTitle: bookedMovie.title,
      date: selectedDate,
      time: selectedTime,
      amount: totalPrice,
      seats: selectedSeats.join(', '), 
      experience: experience,
      image: bookedMovie.image
    };

    try {
      const existingData = await AsyncStorage.getItem('booking_history');
      const historyArray = existingData ? JSON.parse(existingData) : [];
      const updatedHistory = [newBookingEntry, ...historyArray];
      await AsyncStorage.setItem('booking_history', JSON.stringify(updatedHistory));
      
      const existingDB = await AsyncStorage.getItem('bookingsDB');
      const db = existingDB ? JSON.parse(existingDB) : {};
      const updatedSeats = [...(db[currentKey] || []), ...selectedSeats];
      const newDB = {...db, [currentKey]: updatedSeats};
      await AsyncStorage.setItem('bookingsDB', JSON.stringify(newDB));
      setBookingsDB(newDB);
      
      setShowGCash(false);
      setShowTicket(true);
      // Reset snacks after success
      setSelectedSnacksList([]);
      setSnackTotal(0);
    } catch (e) {
      console.error("Storage Error:", e);
    }
  };

  const handleBooking = (movie: Movie) => {
    if (selectedSeats.length === 0) {
      Alert.alert("Hold on!", "Please choose your seats before booking. 🍿");
      return;
    }
    setTransactionId(`TXN-${Math.floor(100000 + Math.random() * 900000)}-CG`);
    setBookedMovie({ ...movie, date: selectedDate, time: selectedTime, experience: experience });
    !isLoggedIn ? setShowLoginModal(true) : setShowGCash(true);
  };

  const movies = [
    { 
      id: 1, title: "Demon Slayer", time: "1:00 PM", rating: "R-13", trending: true, 
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVL-Wy1K4Rr8vldQEBt1TYoHORvh9qVMYfiA&s",
      trailerUrl: "https://www.youtube.com/embed/x7uLutVRBfI", genre: "Anime, Action", director: "Haruo Sotozaki", 
      cast: [ { name: "Y. Matsuoka", img: "https://upload.wikimedia.org/wikipedia/commons/4/4c/Yoshitsugu_Matsuoka_%E6%9D%BE%E5%B2%A1_%E7%A6%8E%E4%B8%9E_2022.jpg" }, { name: "Natsuki Hanae", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvXVTieheWnJ_sPYkrobQpCdhR3qR0F5_p4T_qKN3_rHKO9XkaMRMwluXr4rmBptRnnaO3xbNjCA0XHAQG0k2mriranixmUMOUcSZ-2g&s=10" } ], synopsis: "Tanjiro Kamado - a boy who joined an organization dedicated to hunting down demons."
    },
    { 
      id: 2, title: "Scream", time: "4:30 PM", rating: "R-16", trending: false, 
      image: "https://smcine-digital-cdn.app.vista.co/media/entity/get/FilmPosterGraphic/HO00001447?referenceScheme=HeadOffice&allowPlaceHolder=true&height=500",
      trailerUrl: "https://www.youtube.com/embed/beToTslH17s", genre: "Horror", director: "Matt Bettinelli-Olpin", 
      cast: [ { name: "Neve Campbell", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSRiOoMf8Z-j5DyT-nc1LfmEmHkqcJ33DdpcokgfZBDOhhYH20v2KBM_HuF9nTUC5eaoRjeAKEi8qpQHsfOxJMJr3bW_-g3xWikqwgaaw&s=10" }, { name: "Courtney Cox", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSGv1oiN3uUIGYdv2JmSGpVouH5marKsW-WSyo7vnb7K_xzdbaWpgySYzqeoR5uLkhppwLMcqLubAfQXHm9bF1Ayuj6TFEyx42beYbhRg&s=10" } ], synopsis: "When a new Ghostface killer emerges in the town where Sidney Prescott has built a new life."
    },
    { 
      id: 3, title: "Loved One", time: "10:30 PM", rating: "R-13", trending: true, 
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS5pPx_UQgVBTEfA3a4T7dmKb4EiY6BBz9vLA&s",
      trailerUrl: "https://www.youtube.com/embed/1Ex69XbbbL0", genre: "Drama, Romance", director: "Irene Villamor", 
      cast: [ { name: "Jericho Rosales", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQiyA9tE4BsyEfnfEXazZjcm2YkZm0z_Cmthg&s" }, { name: "Anne Curtis", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQHlsnzo-yQrP0w_RHulfQ7yPq8v6rNzD9NV9xlgU9Glcd71kF1jDtheMf-ND6Vy7pMlkjkrlveqCcf97WiByZK4HuzemhG7UBi6v12EA&s=10" } ], synopsis: "Ten years later, former lovers Ellie and Eric meet to trace memories."
    },
  ];

  const filteredMovies = movies.filter(m => m.title.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0f172a', '#000']} style={StyleSheet.absoluteFill} />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.realTimeHeader}>
          <View>
            <Text style={[styles.brandText, { color: themeColor }]}>CINEGATE</Text>
            <Text style={styles.locText}>GATEWAY CUBAO</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[styles.headerDate, { color: themeColor }]}>
                {currentTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </Text>
            <Text style={styles.headerTime}>
                {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
        </View>

        {isLoggedIn && (
          <TouchableOpacity style={styles.profileBtn} onPress={() => setShowProfile(true)}>
            <Ionicons name="person-circle-outline" size={40} color={themeColor} />
          </TouchableOpacity>
        )}

        <View style={styles.content}>
          <ExperienceToggle experience={experience} setExperience={setExperience} themeColor={themeColor} />
          <TextInput style={styles.searchBar} placeholder="Search movies..." placeholderTextColor="#475569" onChangeText={setSearchQuery} value={searchQuery} />
          
          <Text style={styles.sectionTitle}>Select Schedule</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 15 }}>
            {AVAILABLE_DATES.map((item, idx) => (
              <TouchableOpacity key={idx} onPress={() => { setSelectedDate(item.fullDate); setSelectedSeats([]); }}
                style={[styles.dateChip, selectedDate === item.fullDate && { borderColor: themeColor, backgroundColor: 'rgba(255,255,255,0.05)' }]}>
                <Text style={[styles.dateDay, selectedDate === item.fullDate && { color: themeColor }]}>{item.dayName}</Text>
                <Text style={[styles.dateNum, selectedDate === item.fullDate && { color: themeColor }]}>{item.dayNum}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 25 }}>
            {AVAILABLE_TIMES.map((time, idx) => (
              <TouchableOpacity key={idx} onPress={() => { setSelectedTime(time); setSelectedSeats([]); }}
                style={[styles.timeChip, selectedTime === time && { backgroundColor: themeColor }]}>
                <Text style={[styles.timeTextChip, selectedTime === time && { color: '#000' }]}>{time}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <SeatGrid soldSeats={currentSoldSeats} selectedSeats={selectedSeats} onSelectSeat={handleSeatSelect} themeColor={themeColor} experience={experience} />
          
          {/* UPDATED SNACKTOGGLE CALL */}
          <SnackToggle 
            onUpdateTotal={(total: number, items: any[]) => {
               setSnackTotal(total);
               setSelectedSnacksList(items);
            }} 
            themeColor={themeColor} 
          />

          {selectedSeats.length > 0 && (
            <View style={styles.summaryCard}>
              <Text style={styles.totalLabel}>Total for {selectedSeats.length} Seat(s)</Text>
              <Text style={[styles.totalAmount, { color: themeColor }]}>₱{totalPrice.toFixed(2)}</Text>
            </View>
          )}

          <Text style={styles.sectionTitle}>Now Showing</Text>
          {filteredMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} themeColor={themeColor} 
                onBook={() => { setActiveMovie(movie); setShowTrailer(true); }}
                onOpenTrailer={() => { setActiveMovie(movie); setShowTrailer(true); }}
              />
          ))}
        </View>
      </ScrollView>

      <GCashModal 
        visible={showGCash} 
        amount={totalPrice} 
        transId={transactionId} 
        userEmail={userEmail} 
        bookedMovie={bookedMovie} 
        selectedSeats={selectedSeats}
        snacksOrdered={selectedSnacksList} // <--- IPASA ANG SNACKS DITO
        onClose={() => setShowGCash(false)} 
        onPaymentSuccess={handlePaymentSuccess} 
      />

      <LoginScreen 
        visible={showLoginModal} 
        onClose={() => setShowLoginModal(false)} 
        onLogin={async (email: string) => { 
          const cleanEmail = email.toLowerCase();
          await AsyncStorage.setItem('user_email', cleanEmail);
          setUserEmail(email); 
          setIsLoggedIn(true); 
          setShowLoginModal(false); 
          if(cleanEmail === 'admin@cinegate.com') {
              setTimeout(() => { router.replace('/(tabs)'); }, 500);
          } else {
              setShowGCash(true); 
          }
        }} 
      />
      
      <TicketModal 
        visible={showTicket} 
        movie={bookedMovie} 
        seat={selectedSeats.join(', ')} 
        total={totalPrice} 
        transId={transactionId} 
        onClose={() => { setShowTicket(false); setSelectedSeats([]); }} 
        onOpenAR={() => {
            setShowTicket(false);
            setTimeout(() => { setShowAR(true); }, 300);
        }} 
      />

      <MovieTrailerModal visible={showTrailer} movie={activeMovie} onClose={() => setShowTrailer(false)} themeColor={themeColor} onBook={(movieData: Movie) => { setShowTrailer(false); setTimeout(() => handleBooking(movieData), 150); }} />
      
      <ProfileModal visible={showProfile} onClose={() => setShowProfile(false)} userEmail={userEmail} themeColor={themeColor} onLogout={async () => {
          await AsyncStorage.removeItem('user_email');
          setIsLoggedIn(false); setUserEmail(''); setShowProfile(false); router.replace('/(tabs)');
        }} 
      />

      <CineBot visible={showBot} onClose={() => setShowBot(false)} themeColor={themeColor} />
      <ARWayfinderModal visible={showAR} onClose={() => setShowAR(false)} seatNumber={selectedSeats[0] || "A1"} />

      <View style={styles.fabContainer}>
        <TouchableOpacity style={[styles.botFab, { backgroundColor: themeColor }]} onPress={() => setShowBot(true)}>
            <Ionicons name="chatbubble-ellipses" size={28} color="#000" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  scrollContent: { paddingBottom: 150 },
  realTimeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 25, paddingTop: 60, marginBottom: 20 },
  brandText: { fontSize: 28, fontWeight: '900', letterSpacing: 1 },
  locText: { color: '#64748b', fontSize: 10, fontWeight: 'bold' },
  headerDate: { fontSize: 14, fontWeight: 'bold' },
  headerTime: { fontSize: 12, color: '#94a3b8' },
  profileBtn: { position: 'absolute', top: 60, right: 25, zIndex: 10 },
  content: { paddingHorizontal: 25 },
  searchBar: { backgroundColor: '#1e293b', borderRadius: 15, padding: 16, color: '#fff', marginBottom: 25 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginTop: 20, marginBottom: 15 },
  dateChip: { padding: 12, borderRadius: 15, backgroundColor: '#111827', marginRight: 10, alignItems: 'center', width: 65, borderWidth: 1, borderColor: '#1e293b' },
  dateDay: { color: '#64748b', fontSize: 11 },
  dateNum: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  timeChip: { paddingVertical: 10, paddingHorizontal: 15, borderRadius: 12, backgroundColor: '#111827', marginRight: 10 },
  timeTextChip: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  summaryCard: { marginTop: 25, backgroundColor: '#111827', borderRadius: 20, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: '#1e293b' },
  totalLabel: { color: '#94a3b8', fontSize: 12 },
  totalAmount: { fontSize: 32, fontWeight: '900', marginTop: 5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  compactGcashBox: { width: 320, backgroundColor: '#fff', borderRadius: 25, overflow: 'hidden' },
  gcashHeader: { backgroundColor: '#007dff', paddingVertical: 15, alignItems: 'center' },
  gcashLogo: { color: '#fff', fontSize: 20, fontWeight: '900' },
  gcashBody: { padding: 20, alignItems: 'center' },
  merchantLabel: { color: '#1e293b', fontSize: 12, fontWeight: 'bold' },
  refLabel: { color: '#94a3b8', fontSize: 10 },
  amountContainer: { marginVertical: 15, alignItems: 'center' },
  amountLabel: { fontSize: 11, color: '#64748b' },
  amountValue: { fontSize: 36, fontWeight: '900', color: '#1e293b' },
  qrPlaceholder: { padding: 10, borderWidth: 1, borderColor: '#f1f5f9', borderRadius: 15, marginBottom: 10 },
  qrSubtext: { fontSize: 10, color: '#94a3b8', textAlign: 'center', marginBottom: 15 },
  separator: { width: '100%', height: 1, backgroundColor: '#f1f5f9', marginBottom: 15 },
  payBtn: { backgroundColor: '#007dff', width: '100%', paddingVertical: 15, borderRadius: 12, alignItems: 'center' },
  payBtnText: { color: '#fff', fontWeight: 'bold' },
  cancelBtn: { marginTop: 15 },
  cancelBtnText: { color: '#94a3b8', fontWeight: 'bold', fontSize: 12 },
  otpInputStyle: { backgroundColor: '#f1f5f9', width: '100%', borderRadius: 10, padding: 15, textAlign: 'center', fontSize: 24, fontWeight: 'bold', letterSpacing: 5, color: '#007dff' },
  fabContainer: { position: 'absolute', bottom: 30, right: 25, alignItems: 'flex-end', zIndex: 999 },
  botFab: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 5 },
});