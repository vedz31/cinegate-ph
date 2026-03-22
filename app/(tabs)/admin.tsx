import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Dimensions, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BarChart } from "react-native-gifted-charts";
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';

const { width } = Dimensions.get('window');
const API_URL = 'http://192.168.100.24:5000'; // Siguraduhin na tama ang IP mo

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('movies');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // State para sa Live Data
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalTickets: 0,
    snackRevenue: 0,
    dailySales: [0, 0, 0, 0, 0, 0, 0] // M, T, W, T, F, S, S
  });

  // State para sa Inventory
  const [inventory, setInventory] = useState([
    { id: 1, name: 'Popcorn XL', stock: 20, price: 150 },
    { id: 2, name: 'Soda Large', stock: 20, price: 85 },
    { id: 3, name: 'Hotdog Sandwich', stock: 20, price: 110 },
    { id: 4, name: 'Nachos Supreme', stock: 20, price: 130 }
  ]);

  const fetchLiveStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/stats`);
      if (response.data.success) {
        setStats(response.data.stats);
        // Kung ang server ay nagbabalik ng inventory, i-update dito:
        if (response.data.inventory) {
          setInventory(response.data.inventory);
        }
      }
    } catch (e) {
      console.log("❌ Admin Dashboard: Server unreachable.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLiveStats();
    const interval = setInterval(fetchLiveStats, 5000); 
    return () => clearInterval(interval);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchLiveStats();
    }, [])
  );

  // REAL-TIME CHART LOGIC:
  // Gagamit tayo ng data mula sa stats.dailySales (0 kung wala pang benta)
  const barData = [
    { value: stats.dailySales[0] || 0, label: 'M', frontColor: '#00A3FF' },
    { value: stats.dailySales[1] || 0, label: 'T', frontColor: '#00A3FF' },
    { value: stats.dailySales[2] || 0, label: 'W', frontColor: '#00A3FF' },
    { value: stats.dailySales[3] || 0, label: 'T', frontColor: '#00A3FF' },
    { value: stats.dailySales[4] || 0, label: 'F', frontColor: '#FF8C00' }, // Highlight current/near weekend
    { value: stats.dailySales[5] || 0, label: 'S', frontColor: '#FF8C00' },
    { value: stats.dailySales[6] || 0, label: 'S', frontColor: '#FF8C00' },
  ];

  const MovieItem = ({ title, genre, status }: any) => (
    <View style={styles.listItem}>
      <View>
        <Text style={styles.listTitle}>{title}</Text>
        <Text style={styles.listSub}>{genre}</Text>
      </View>
      <View style={[styles.statusBadge, { backgroundColor: status === 'Now Showing' ? '#22c55e20' : '#eab30820' }]}>
        <Text style={[styles.statusText, { color: status === 'Now Showing' ? '#22c55e' : '#eab308' }]}>{status}</Text>
      </View>
    </View>
  );

  const InventoryItem = ({ item }: any) => (
    <View style={styles.listItem}>
      <View>
        <Text style={styles.listTitle}>{item.name}</Text>
        <Text style={styles.listSub}>₱{item.price} • Price per unit</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[styles.stockValue, { color: item.stock < 5 ? '#ef4444' : '#fff' }]}>
          {item.stock} Left
        </Text>
        <View style={[styles.progressBar, { width: 60 }]}>
           <View style={[styles.progressFill, { width: `${(item.stock / 20) * 100}%`, backgroundColor: item.stock < 5 ? '#ef4444' : '#00A3FF' }]} />
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchLiveStats} tintColor="#00A3FF" />}
      >
        <View style={styles.header}>
          <Text style={styles.headerSubtitle}>CINEGATE GATEWAY CUBAO</Text>
          <Text style={styles.headerTitle}>System Control</Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { width: '100%', marginBottom: 15 }]}>
             <View style={styles.revHeader}>
                <Text style={styles.cardLabel}>Weekly Revenue</Text>
                <Text style={styles.revValue}>₱{Number(stats.totalRevenue).toLocaleString()}</Text>
             </View>
             <View style={{ marginTop: 20, alignItems: 'center' }}>
                {loading ? <ActivityIndicator color="#00A3FF" /> : (
                  <BarChart
                    data={barData}
                    barWidth={18}
                    noOfSections={3}
                    frontColor="#00A3FF"
                    yAxisTextStyle={{color: '#64748b', fontSize: 10}}
                    xAxisLabelTextStyle={{color: '#64748b', fontSize: 10}}
                    hideRules
                    showFractionalValues={false}
                    yAxisThickness={0}
                    xAxisThickness={0}
                  />
                )}
             </View>
          </View>

          <View style={styles.row}>
            <View style={styles.smallCard}>
              <Ionicons name="ticket" size={20} color="#00A3FF" />
              <Text style={styles.smallValue}>{stats.totalTickets}</Text>
              <Text style={styles.smallLabel}>Tickets Sold</Text>
            </View>
            <View style={styles.smallCard}>
              <Ionicons name="fast-food" size={20} color="#FF8C00" />
              <Text style={styles.smallValue}>₱{Number(stats.snackRevenue).toLocaleString()}</Text>
              <Text style={styles.smallLabel}>Snack Revenue</Text>
            </View>
          </View>
        </View>

        <View style={styles.managementBox}>
          <View style={styles.tabBar}>
            {['movies', 'snacks', 'logs'].map((tab) => (
              <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)} style={[styles.tab, activeTab === tab && styles.activeTab]}>
                <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.listContainer}>
            {activeTab === 'movies' && (
              <>
                <MovieItem title="Demon Slayer: Hashira Training" genre="Action/Anime" status="Now Showing" />
                <MovieItem title="Scream VI" genre="Horror" status="Coming Soon" />
                <TouchableOpacity style={styles.addButton} onPress={() => Alert.alert("Add Movie", "Opening Movie Editor...")}>
                  <Ionicons name="add" size={20} color="#fff" />
                  <Text style={styles.addButtonText}>Add Movie Details</Text>
                </TouchableOpacity>
              </>
            )}
            {activeTab === 'snacks' && (
               <View>
                 <Text style={styles.sectionSub}>Inventory Levels (Base: 20 units)</Text>
                 {inventory.map(item => <InventoryItem key={item.id} item={item} />)}
               </View>
            )}
            {activeTab === 'logs' && (
              <View style={styles.placeholderBox}>
                <Ionicons name="list-outline" size={40} color="#334155" />
                <Text style={styles.emptyText}>Transaction logs are being updated in real-time.</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  scroll: { padding: 20, paddingTop: 60, paddingBottom: 100 },
  header: { marginBottom: 25 },
  headerSubtitle: { color: '#00A3FF', fontSize: 10, fontWeight: '800', letterSpacing: 2 },
  headerTitle: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  statsGrid: { marginBottom: 20 },
  statCard: { backgroundColor: '#111827', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#1e293b' },
  revHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  revValue: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  smallCard: { backgroundColor: '#111827', borderRadius: 24, padding: 20, width: '48%', borderWidth: 1, borderColor: '#1e293b' },
  cardLabel: { color: '#94a3b8', fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  smallValue: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginVertical: 8 },
  smallLabel: { color: '#64748b', fontSize: 11 },
  managementBox: { backgroundColor: '#111827', borderRadius: 24, padding: 5, borderWidth: 1, borderColor: '#1e293b' },
  tabBar: { flexDirection: 'row', padding: 10 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 15 },
  activeTab: { backgroundColor: '#1e293b' },
  tabText: { color: '#64748b', fontWeight: '600' },
  activeTabText: { color: '#00A3FF' },
  listContainer: { padding: 15 },
  listItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0f172a', padding: 15, borderRadius: 15, marginBottom: 10 },
  listTitle: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  listSub: { color: '#64748b', fontSize: 12 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: 'bold' },
  addButton: { backgroundColor: '#00A3FF', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 15, borderRadius: 15, marginTop: 10 },
  addButtonText: { color: '#fff', fontWeight: 'bold', marginLeft: 8 },
  placeholderBox: { alignItems: 'center', paddingVertical: 30 },
  emptyText: { color: '#475569', textAlign: 'center', marginTop: 10, fontSize: 12 },
  sectionSub: { color: '#94a3b8', fontSize: 12, marginBottom: 15, fontWeight: 'bold' },
  stockValue: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  progressBar: { height: 4, backgroundColor: '#1e293b', borderRadius: 2, marginTop: 5, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 }
});