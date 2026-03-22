import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface ProfileModalProps {
  visible: boolean;
  onClose: () => void;
  onLogout: () => void;
  themeColor: string;
  userEmail: string;     
  moviesWatched: number; 
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ 
  visible, 
  onClose, 
  onLogout, 
  themeColor, 
  userEmail, 
  moviesWatched 
}) => {
  
  const rawName = userEmail ? userEmail.split('@')[0] : 'Guest';
  const displayName = rawName.charAt(0).toUpperCase() + rawName.slice(1);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.profileContainer}>
          <LinearGradient colors={['#1e293b', '#0f172a']} style={StyleSheet.absoluteFill} borderRadius={25} />
          
          <View style={styles.header}>
            <Text style={styles.title}>My Profile</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#94a3b8" />
            </TouchableOpacity>
          </View>

          <View style={styles.userInfo}>
            <View style={[styles.avatar, { borderColor: themeColor }]}>
              <Ionicons name="person" size={40} color={themeColor} />
            </View>
            <Text style={styles.userName}>{displayName}</Text>
            <Text style={styles.userEmail}>{userEmail || 'Not logged in'}</Text>
            <View style={[styles.badge, { backgroundColor: `${themeColor}20` }]}>
              <Text style={[styles.badgeText, { color: themeColor }]}>Premium Member</Text>
            </View>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{moviesWatched}</Text>
              <Text style={styles.statLabel}>Movies Watched</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>3</Text>
              <Text style={styles.statLabel}>Watchlist</Text>
            </View>
          </View>

          <View style={styles.menuContainer}>
            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="settings-outline" size={22} color="#cbd5e1" />
              <Text style={styles.menuText}>Account Settings</Text>
              <Ionicons name="chevron-forward" size={20} color="#475569" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="help-buoy-outline" size={22} color="#cbd5e1" />
              <Text style={styles.menuText}>Help & Support</Text>
              <Ionicons name="chevron-forward" size={20} color="#475569" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
            <Ionicons name="log-out-outline" size={22} color="#ef4444" />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>

        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.8)', 
    justifyContent: 'flex-end' 
  },
  profileContainer: { 
    height: '75%', 
    backgroundColor: '#0f172a', 
    borderTopLeftRadius: 30, 
    borderTopRightRadius: 30, 
    padding: 25, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: -5 }, 
    shadowOpacity: 0.5, 
    shadowRadius: 10, 
    elevation: 20 
  },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 30 
  },
  title: { 
    color: '#fff', 
    fontSize: 22, 
    fontWeight: 'bold' 
  },
  closeBtn: { 
    padding: 5, 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    borderRadius: 20 
  },
  userInfo: { 
    alignItems: 'center', 
    marginBottom: 30 
  },
  avatar: { 
    width: 90, 
    height: 90, 
    borderRadius: 45, 
    backgroundColor: '#1e293b', 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 2, 
    marginBottom: 15 
  },
  userName: { 
    color: '#fff', 
    fontSize: 24, 
    fontWeight: '900', 
    marginBottom: 5 
  },
  userEmail: { 
    color: '#94a3b8', 
    fontSize: 14, 
    marginBottom: 15 
  },
  badge: { 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 15 
  },
  badgeText: { 
    fontSize: 11, 
    fontWeight: 'bold', 
    textTransform: 'uppercase', 
    letterSpacing: 1 
  },
  statsContainer: { 
    flexDirection: 'row', 
    backgroundColor: 'rgba(0,0,0,0.3)', 
    borderRadius: 20, 
    padding: 20, 
    marginBottom: 30, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)' 
  },
  statBox: { 
    flex: 1, 
    alignItems: 'center' 
  },
  statNumber: { 
    color: '#fff', 
    fontSize: 22, 
    fontWeight: 'bold', 
    marginBottom: 5 
  },
  statLabel: { 
    color: '#64748b', 
    fontSize: 12, 
    fontWeight: '600' 
  },
  divider: { 
    width: 1, 
    backgroundColor: 'rgba(255,255,255,0.1)' 
  },
  menuContainer: { 
    marginBottom: 30 
  },
  menuItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 15, 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(255,255,255,0.05)' 
  },
  menuText: { 
    flex: 1, 
    color: '#f8fafc', 
    fontSize: 16, 
    marginLeft: 15, 
    fontWeight: '500' 
  },
  logoutBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    backgroundColor: 'rgba(239, 68, 68, 0.1)', 
    paddingVertical: 16, 
    borderRadius: 15, 
    borderWidth: 1, 
    borderColor: 'rgba(239, 68, 68, 0.3)' 
  },
  logoutText: { 
    color: '#ef4444', 
    fontSize: 16, 
    fontWeight: 'bold', 
    marginLeft: 10 
  },
});