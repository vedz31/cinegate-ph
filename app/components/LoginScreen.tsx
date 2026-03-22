import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');

interface LoginScreenProps {
  visible: boolean;
  onLogin: (email: string) => void;
  onClose: () => void;
}

export const LoginScreen = ({ visible, onLogin, onClose }: LoginScreenProps) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: '',
    message: '',
    isSuccess: false,
  });

  const API_URL = Platform.OS === 'web' ? 'http://localhost:5000' : 'http://192.168.100.24:5000';

  const showCustomAlert = (title: string, message: string, isSuccess: boolean = false) => {
    setAlertConfig({ visible: true, title, message, isSuccess });
  };

  const handleCustomAlertClose = () => {
    setAlertConfig({ ...alertConfig, visible: false });
    if (alertConfig.isSuccess && mode === 'login') {
      onLogin(email.toLowerCase()); 
    }
  };

  const handleAction = async () => {
    // MODIFIED VALIDATION: Tinanggal ang strict Gmail check para sa Admin Access
    if (!email.includes('@')) {
      showCustomAlert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    setIsLoading(true);

    if (mode === 'forgot') {
      setTimeout(() => {
        setIsLoading(false);
        showCustomAlert("Email Sent!", "We have sent the password reset link to your email.", true);
        setMode('login');
      }, 1500);
      return;
    }

    if (password.length < 5) { // Ginawa nating 5 para mas madali i-test ang 'admin' password
      setIsLoading(false);
      showCustomAlert("Security", "Password must be at least 5 characters long.");
      return;
    }

    if (mode === 'login') {
      try {
        const response = await fetch(`${API_URL}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.toLowerCase(), password }),
        });

        const data = await response.json();

        if (response.ok) {
          // Check kung admin para sa special message
          const welcomeMsg = email.toLowerCase() === 'admin@cinegate.com' 
            ? "Admin Access Granted. Dashboard Unlocked!" 
            : "Welcome back to Cinegate!";
          
          showCustomAlert("Success", welcomeMsg, true);
        } else {
          showCustomAlert("Login Failed", data.message || "Incorrect email or password.");
        }
      } catch (error) {
        showCustomAlert("Connection Error", "Cannot connect to server at " + API_URL);
      }
    } else if (mode === 'register') {
      if (!fullName) {
        setIsLoading(false);
        showCustomAlert("Required Field", "Please enter your Full Name.");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullname: fullName,
            email: email.toLowerCase(),
            password: password
          }),
        });

        const data = await response.json();

        if (response.ok) {
          showCustomAlert("Registration Successful!", "You may now log in.", true);
          setMode('login'); 
          setFullName(''); 
          setPassword(''); 
        } else {
          showCustomAlert("Registration Error", data.message || "Problem creating account.");
        }
      } catch (error) {
        showCustomAlert("Connection Error", "Check your backend connection.");
      }
    }
    
    setIsLoading(false);
  };

  const handleResendVerification = () => {
    if (!email) {
      showCustomAlert("Email Required", "Please enter your email.");
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      showCustomAlert("Verification Sent", "Check your inbox for the link.", true);
    }, 1500);
  };

  return (
    <Modal visible={visible} animationType="fade" transparent={true}>
      <View style={styles.overlay}>
        <View style={styles.loginCard}>
          <LinearGradient colors={['#1e293b', '#0f172a']} style={styles.gradientBorder}>
            <View style={styles.innerCard}>
              <Text style={styles.brandLogo}>CINEGATE</Text>
              <View style={styles.divider} />
              <Text style={styles.tagline}>PREMIUM MOVIE EXPERIENCE</Text>

              <Text style={styles.welcomeText}>
                {mode === 'login' && 'Watch the latest movies in our theatres!'}
                {mode === 'register' && 'Join us and get the best seats!'}
                {mode === 'forgot' && 'Reset your password'}
              </Text>

              {mode === 'register' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Full Name</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Juan Dela Cruz"
                    placeholderTextColor="#64748b"
                    value={fullName}
                    onChangeText={setFullName}
                  />
                </View>
              )}

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  placeholder="name@gmail.com"
                  placeholderTextColor="#64748b"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>

              {mode !== 'forgot' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Password</Text>
                  <View style={styles.passwordContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      placeholder="••••••••"
                      placeholderTextColor="#64748b"
                      secureTextEntry={!showPassword}
                      value={password}
                      onChangeText={setPassword}
                    />
                    <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword(!showPassword)}>
                      <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#64748b" />
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {mode === 'login' && (
                <View style={styles.footerLinks}>
                  <TouchableOpacity onPress={handleResendVerification} activeOpacity={0.7}>
                    <Text style={styles.linkText}>Resend Verification</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setMode('forgot')} activeOpacity={0.7}>
                    <Text style={styles.linkText}>Forgot Password?</Text>
                  </TouchableOpacity>
                </View>
              )}

              <TouchableOpacity onPress={handleAction} activeOpacity={0.8} style={styles.btnWrapper} disabled={isLoading}>
                <LinearGradient colors={['#00A3FF', '#0066FF']} style={styles.signInBtn}>
                  {isLoading ? <ActivityIndicator color="#ffffff" /> : (
                    <Text style={styles.signInBtnText}>
                      {mode === 'login' && 'SIGN IN'}
                      {mode === 'register' && 'REGISTER NOW'}
                      {mode === 'forgot' && 'SEND RESET LINK'}
                    </Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.signUpRow}>
                <Text style={styles.noAccountText}>
                  {mode === 'login' ? "Not yet a member? " : "Already have an account? "}
                </Text>
                <TouchableOpacity onPress={() => setMode(mode === 'login' ? 'register' : 'login')} activeOpacity={0.7}>
                  <Text style={styles.signUpLink}>
                    {mode === 'login' ? 'Register Here!' : 'Login Here'}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
                <Text style={styles.closeBtnText}>Go Back</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>

        {alertConfig.visible && (
          <View style={styles.customAlertOverlay}>
            <View style={styles.customAlertBox}>
              <Ionicons 
                name={alertConfig.isSuccess ? "checkmark-circle" : "warning"} 
                size={40} 
                color={alertConfig.isSuccess ? "#00A3FF" : "#ef4444"} 
                style={{ marginBottom: 10 }}
              />
              <Text style={styles.customAlertTitle}>{alertConfig.title}</Text>
              <Text style={styles.customAlertMessage}>{alertConfig.message}</Text>
              <TouchableOpacity 
                style={[styles.customAlertBtn, alertConfig.isSuccess && styles.customAlertBtnSuccess]} 
                onPress={handleCustomAlertClose}
              >
                <Text style={styles.customAlertBtnText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center' },
  loginCard: { width: Platform.OS === 'web' ? 400 : width * 0.9, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(0, 163, 255, 0.3)' },
  gradientBorder: { padding: 2 },
  innerCard: { backgroundColor: '#0f172a', borderRadius: 18, padding: 30, alignItems: 'center' },
  brandLogo: { color: '#00A3FF', fontSize: 32, fontWeight: '900', letterSpacing: 3 },
  divider: { width: 40, height: 3, backgroundColor: '#00A3FF', marginVertical: 10 },
  tagline: { color: '#94a3b8', fontSize: 10, letterSpacing: 2, marginBottom: 20 },
  welcomeText: { color: '#FFD700', fontSize: 14, fontWeight: '700', textAlign: 'center', marginBottom: 30 },
  inputGroup: { width: '100%', marginBottom: 20 },
  inputLabel: { color: '#f8fafc', fontSize: 12, marginBottom: 8, fontWeight: '600' },
  input: { backgroundColor: '#1e293b', borderRadius: 8, padding: 12, color: '#fff', borderWidth: 1, borderColor: '#334155' },
  passwordContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e293b', borderRadius: 8, borderWidth: 1, borderColor: '#334155' },
  passwordInput: { flex: 1, padding: 12, color: '#fff' },
  eyeIcon: { padding: 10 },
  footerLinks: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 30 },
  linkText: { color: '#64748b', fontSize: 11 },
  btnWrapper: { width: '100%', alignItems: 'center' },
  signInBtn: { width: '100%', paddingVertical: 15, borderRadius: 10, alignItems: 'center', marginBottom: 20 },
  signInBtnText: { color: '#fff', fontWeight: '900', fontSize: 16, letterSpacing: 1 },
  signUpRow: { flexDirection: 'row', marginTop: 10 },
  noAccountText: { color: '#94a3b8', fontSize: 12 },
  signUpLink: { color: '#00A3FF', fontSize: 12, fontWeight: 'bold' },
  closeBtn: { marginTop: 20 },
  closeBtnText: { color: '#475569', fontSize: 12 },
  customAlertOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  customAlertBox: { backgroundColor: '#1e293b', width: 300, borderRadius: 15, padding: 25, alignItems: 'center', borderWidth: 1, borderColor: '#334155', elevation: 8 },
  customAlertTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  customAlertMessage: { color: '#cbd5e1', fontSize: 14, textAlign: 'center', marginBottom: 20, lineHeight: 20 },
  customAlertBtn: { backgroundColor: '#ef4444', paddingVertical: 10, paddingHorizontal: 30, borderRadius: 8, width: '100%', alignItems: 'center' },
  customAlertBtnSuccess: { backgroundColor: '#00A3FF' },
  customAlertBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
});