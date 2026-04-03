
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Alert, TouchableOpacity, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFinance } from '../context/FinanceContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native'; 

const { width } = Dimensions.get('window');

const HomeScreen = () => {
  const { balance, totalIncome, totalExpense, clearAllData, transactions } = useFinance();
  const [displayName, setDisplayName] = useState('User');
  const [greeting, setGreeting] = useState('Welcome');
  
  const navigation = useNavigation(); 

  useEffect(() => {
    const loadProfile = async () => {
      const name = await AsyncStorage.getItem('userName');
      if (name) setDisplayName(name);

      
      const hrs = new Date().getHours();
      if (hrs < 12) setGreeting('Good Morning');
      else if (hrs < 18) setGreeting('Good Afternoon');
      else setGreeting('Good Evening');
    };
    loadProfile();
  }, []);

  
  const expensePercent = totalIncome > 0 ? (totalExpense / totalIncome) : 0;

  const handleReset = () => {
    Alert.alert(
      "Reset All Data?",
      "This action cannot be undone. Are you sure you want to clear all your financial data and start fresh?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Reset", style: "destructive", onPress: () => clearAllData() }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.welcome}>{greeting},</Text>
            <Text style={styles.userName}>{displayName} 👋</Text>
          </View>
          <TouchableOpacity onPress={handleReset} style={styles.resetBtn}>
            <MaterialCommunityIcons name="refresh" size={22} color="#f0c072" />
          </TouchableOpacity>
        </View>

        
        <View style={styles.balanceCard}>
          <View style={styles.cardInfo}>
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={styles.balanceAmount}>₹{balance.toLocaleString('en-IN')}</Text>
          </View>
          <MaterialCommunityIcons name="integrated-circuit-chip" size={40} color="rgba(255,255,255,0.3)" />
          <View style={styles.cardCircle} />
        </View>

        
        <View style={styles.progressSection}>
          <View style={styles.progressInfo}>
            <Text style={styles.progressText}>Monthly Spending</Text>
            <Text style={styles.progressText}>{Math.round(expensePercent * 100)}%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${Math.min(expensePercent * 100, 100)}%`, backgroundColor: expensePercent > 0.8 ? '#FF3B30' : '#f0c072' }]} />
          </View>
        </View>

        
        <View style={styles.statsRow}>
          <View style={[styles.statBox, {borderLeftWidth: 4, borderLeftColor: '#34C759'}]}>
            <Text style={styles.statLabel}>Income</Text>
            <Text style={[styles.statAmount, {color: '#34C759'}]}>₹{totalIncome}</Text>
          </View>
          <View style={[styles.statBox, {borderLeftWidth: 4, borderLeftColor: '#FF3B30'}]}>
            <Text style={styles.statLabel}>Expenses</Text>
            <Text style={[styles.statAmount, {color: '#FF3B30'}]}>₹{totalExpense}</Text>
          </View>
        </View>

        
        <View style={styles.recentHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
         
          <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
            <Text style={styles.seeAll}>View History</Text>
          </TouchableOpacity>
        </View>

        {transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="inbox-outline" size={50} color="#DDD" />
            <Text style={styles.emptyText}>Tap the '+' to log your first expense!</Text>
          </View>
        ) : (
          transactions.slice(0, 5).map((item) => (
            <View key={item.id} style={styles.transactionItem}>
              <View style={[styles.transIconCircle, {backgroundColor: item.type === 'Income' ? '#E8F9EE' : '#FEEBEB'}]}>
                <MaterialCommunityIcons 
                  name={item.type === 'Income' ? 'plus' : 'minus'} 
                  size={20} 
                  color={item.type === 'Income' ? '#34C759' : '#FF3B30'} 
                />
              </View>
              
              <View style={styles.transDetails}>
                <Text style={styles.transNote} numberOfLines={1}>{item.note || "General"}</Text>
                <Text style={styles.transDate}>{new Date(item.date).toLocaleDateString()}</Text>
              </View>

              <Text style={[styles.transAmount, {color: item.type === 'Income' ? '#34C759' : '#1A1A1A'}]}>
                {item.type === 'Income' ? '+' : '-'} ₹{item.amount}
              </Text>
            </View>
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { padding: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  welcome: { fontSize: 14, color: '#8E8E93', fontWeight: '500' },
  userName: { fontSize: 22, fontWeight: 'bold', color: '#1A1A1A' },
  resetBtn: { width: 40, height: 40, backgroundColor: '#FFF9EF', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  
  balanceCard: { 
    backgroundColor: '#1A1A1A', 
    padding: 25, 
    borderRadius: 24, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: {width: 0, height: 5}
  },
  balanceLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 14 },
  balanceAmount: { color: '#f0c072', fontSize: 30, fontWeight: 'bold', marginTop: 5 },
  cardCircle: { position: 'absolute', right: -30, bottom: -30, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(240,192,114,0.1)' },

  progressSection: { marginTop: 25 },
  progressInfo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressText: { fontSize: 13, color: '#8E8E93', fontWeight: '600' },
  progressBarBg: { height: 6, backgroundColor: '#F0F2F5', borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 3 },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  statBox: { backgroundColor: '#F8F9FE', width: '47%', padding: 15, borderRadius: 16 },
  statLabel: { fontSize: 12, color: '#8E8E93', fontWeight: 'bold' },
  statAmount: { fontSize: 18, fontWeight: 'bold', marginTop: 4 },
  
  recentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 30, marginBottom: 15 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A' },
  seeAll: { color: '#f0c072', fontSize: 14, fontWeight: '700' },

  transactionItem: { flexDirection: 'row', paddingVertical: 12, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F0F2F5' },
  transIconCircle: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  transDetails: { flex: 1, marginLeft: 15 },
  transNote: { fontSize: 16, fontWeight: '600', color: '#1A1A1A' },
  transDate: { fontSize: 12, color: '#8E8E93', marginTop: 2 },
  transAmount: { fontSize: 16, fontWeight: 'bold' },

  emptyState: { alignItems: 'center', marginTop: 30 },
  emptyText: { color: '#8E8E93', marginTop: 10, fontSize: 14, textAlign: 'center' }
});

export default HomeScreen;