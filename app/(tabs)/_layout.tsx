import React, { useEffect, useState } from 'react';
import { Tabs, useSegments } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function TabLayout() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const segments = useSegments(); // Nakabantay sa bawat galaw sa app para mag-refresh ang UI

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const email = await AsyncStorage.getItem('user_email');
        // Ginawang toLowerCase para iwas error kahit "Admin" or "admin" ang input
        const isUserAdmin = email?.toLowerCase() === 'admin@cinegate.com';
        setIsAdmin(isUserAdmin);
      } catch (e) {
        setIsAdmin(false);
      }
    };
    checkAdmin();
  }, [segments]); // Re-run tuwing magpapalit ng screen (tabs, modal, or login)

  // Para iwas "flicker" o pagpapakita ng admin tab saglit habang naglo-load
  if (isAdmin === null) return null;

  return (
    <Tabs screenOptions={{ 
      tabBarStyle: { 
        backgroundColor: '#050505', // Deep black para sa IMAX look
        borderTopColor: '#1e293b',
        height: 60,
        paddingBottom: 8
      },
      tabBarActiveTintColor: '#00A3FF', // IMAX Blue
      tabBarInactiveTintColor: '#64748b',
    }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerShown: false,
          tabBarIcon: ({ color }) => <Ionicons name="film-outline" size={24} color={color} />,
        }}
      />
      
      <Tabs.Screen
        name="history"
        options={{
          title: 'Tickets',
          headerShown: false,
          tabBarIcon: ({ color }) => <Ionicons name="receipt-outline" size={24} color={color} />,
        }}
      />

      {/* Lalabas lang ito kung ang 'user_email' sa storage ay admin@cinegate.com */}
      <Tabs.Screen
        name="admin"
        options={{
          title: 'Admin',
          headerShown: false,
          // Kapag null ang href, hindi lilitaw ang icon sa baba
          href: isAdmin ? '/admin' : null, 
          tabBarIcon: ({ color }) => <Ionicons name="stats-chart" size={24} color={color} />,
        }}
      />

      {/* Tinago natin ang 'explore' para malinis ang hitsura */}
      <Tabs.Screen 
        name="explore" 
        options={{ 
          href: null 
        }} 
      />
    </Tabs>
  );
}