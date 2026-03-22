import React, { useState, useEffect, useRef } from 'react';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, Animated, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { height } = Dimensions.get('window');

export const CineBot = ({ visible, onClose, themeColor }: any) => {
  const [messages, setMessages] = useState([
    { id: 1, text: "Mabuhay! I'm CineBot. How can I assist you today? 🍿", sender: 'bot' }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const botLogic = (option: string) => {
    // User Message
    const newUserMsg = { id: Date.now(), text: option, sender: 'user' };
    setMessages(prev => [...prev, newUserMsg]);
    
    setIsTyping(true);

    // Bot Response Logic based on your specific cinema rules
    setTimeout(() => {
      let response = "";
      switch (option) {
        case 'Refund Policy':
          response = "Tickets are non-refundable once the GCash payment is successful. However, you can reschedule 2 hours before the movie starts at our counter.";
          break;
        case 'Ticket Prices':
          response = "Standard tickets are ₱450, while IMAX Experience is ₱800. Our Snack Bundle add-on is ₱250.";
          break;
        case 'Location':
          response = "Cinegate is located at PHINMA SJC, Cine Gate, Manila City. See you there!";
          break;
        case 'Lost Ticket':
          response = "Don't worry! Your booking is saved in your 'History' tab. Just show your Transaction ID to our cinema staff.";
          break;
        default:
          response = "I'm sorry, I didn't get that. Please select from the options below.";
      }

      const newBotMsg = { id: Date.now() + 1, text: response, sender: 'bot' };
      setMessages(prev => [...prev, newBotMsg]);
      setIsTyping(false);
    }, 1500); // 1.5 seconds "thinking" time
  };

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages, isTyping]);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.botContainer}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: themeColor }]}>
            <View style={styles.headerTitle}>
              <View style={[styles.onlineDot, { backgroundColor: themeColor }]} />
              <Text style={styles.headerText}>CineBot Support</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close-circle" size={28} color="#94a3b8" />
            </TouchableOpacity>
          </View>

          {/* Chat Area */}
          <ScrollView 
            ref={scrollViewRef}
            contentContainerStyle={styles.chatPadding}
            showsVerticalScrollIndicator={false}
          >
            {messages.map((msg) => (
              <View key={msg.id} style={[
                styles.messageBubble, 
                msg.sender === 'user' ? styles.userBubble : [styles.botBubble, { borderLeftColor: themeColor }]
              ]}>
                <Text style={styles.messageText}>{msg.text}</Text>
              </View>
            ))}
            {isTyping && (
              <Text style={styles.typingText}>CineBot is typing...</Text>
            )}
          </ScrollView>

          {/* Quick Reply Options */}
          <View style={styles.optionsContainer}>
            <Text style={styles.optionLabel}>Frequently Asked Questions:</Text>
            <View style={styles.chipWrapper}>
              {['Refund Policy', 'Ticket Prices', 'Location', 'Lost Ticket'].map((item) => (
                <TouchableOpacity 
                  key={item} 
                  style={[styles.chip, { borderColor: themeColor }]} 
                  onPress={() => botLogic(item)}
                >
                  <Text style={[styles.chipText, { color: themeColor }]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  botContainer: { height: height * 0.7, backgroundColor: '#0f172a', borderTopLeftRadius: 30, borderTopRightRadius: 30, overflow: 'hidden' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1 },
  headerTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  onlineDot: { width: 8, height: 8, borderRadius: 4 },
  headerText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  chatPadding: { padding: 20, paddingBottom: 40 },
  messageBubble: { maxWidth: '85%', padding: 15, borderRadius: 20, marginBottom: 15 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#1e293b', borderBottomRightRadius: 2 },
  botBubble: { alignSelf: 'flex-start', backgroundColor: '#334155', borderBottomLeftRadius: 2, borderLeftWidth: 4 },
  messageText: { color: '#f1f5f9', fontSize: 14, lineHeight: 20 },
  typingText: { color: '#64748b', fontSize: 11, fontStyle: 'italic', marginLeft: 5 },
  optionsContainer: { padding: 20, backgroundColor: '#1e293b', borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  optionLabel: { color: '#94a3b8', fontSize: 10, fontWeight: 'bold', marginBottom: 12, letterSpacing: 1 },
  chipWrapper: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1, backgroundColor: 'rgba(255,255,255,0.05)' },
  chipText: { fontSize: 11, fontWeight: '600' }
});