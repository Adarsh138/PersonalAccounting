import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LineChart, PieChart } from "react-native-chart-kit"; 
import { useFinance } from '../context/FinanceContext';

const { width } = Dimensions.get('window');

const InsightsScreen = () => {
  const { totalIncome, totalExpense, balance, transactions } = useFinance();

  // --- Logic & Data Calculations ---
  const expenseRatio = totalIncome > 0 ? (totalExpense / totalIncome) : 0;
  const savingsRatio = totalIncome > 0 ? (balance / totalIncome) : 0;

  const getSmartTip = () => {
    if (totalIncome === 0) return "Add your income to see financial insights!";
    if (expenseRatio > 0.8) return "Warning: You're spending more than 80% of your income. Try to cut down!";
    if (savingsRatio > 0.2) return "Great job! You're saving more than 20% of your earnings.";
    return "Keep track of your daily expenses to maintain a healthy balance.";
  };

 
  const chartConfig = {
    backgroundColor: "#fff",
    backgroundGradientFrom: "#fff",
    backgroundGradientTo: "#fff",
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(26, 26, 26, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(142, 142, 147, ${opacity})`,
    propsForDots: { r: "5", strokeWidth: "2", stroke: "#f0c072" }
  };

  
  const lastFive = transactions.slice(0, 5).reverse();
  const lineData = {
    labels: lastFive.map((_, i) => `T${i + 1}`),
    datasets: [{
      data: lastFive.length > 0 ? lastFive.map(t => t.amount) : [0],
      color: (opacity = 1) => `rgba(240, 192, 114, ${opacity})`,
      strokeWidth: 3
    }]
  };

  
  const pieData = [
    { name: "Income", population: totalIncome || 1, color: "#34C759", legendFontColor: "#7F7F7F", legendFontSize: 12 },
    { name: "Expense", population: totalExpense || 0, color: "#FF3B30", legendFontColor: "#7F7F7F", legendFontSize: 12 },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        <Text style={styles.headerTitle}>Financial Analytics 📊</Text>

        
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Spending Trend (Last 5)</Text>
          <LineChart
            data={lineData}
            width={width - 50}
            height={180}
            chartConfig={chartConfig}
            bezier
            style={{ marginVertical: 8, borderRadius: 16 }}
          />
        </View>

        
        <View style={styles.analysisCard}>
          <Text style={styles.cardSubTitle}>Expense vs Income Ratio</Text>
          <View style={styles.progressContainer}>
            <View style={styles.barBackground}>
              <View style={[styles.barFill, { width: `${Math.min(expenseRatio * 100, 100)}%`, backgroundColor: expenseRatio > 0.8 ? '#FF3B30' : '#f0c072' }]} />
            </View>
            <View style={styles.labelRow}>
              <Text style={styles.labelText}>Spent: {Math.round(expenseRatio * 100)}%</Text>
              <Text style={styles.labelText}>Savings: ₹{balance > 0 ? balance : 0}</Text>
            </View>
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.statsGrid}>
             <View style={styles.gridItem}>
                <Text style={styles.gridLabel}>Total Items</Text>
                <Text style={styles.gridValue}>{transactions.length}</Text>
             </View>
             <View style={styles.gridItem}>
                <Text style={styles.gridLabel}>Net Balance</Text>
                <Text style={[styles.gridValue, {color: balance >= 0 ? '#34C759' : '#FF3B30'}]}>₹{balance}</Text>
             </View>
          </View>
        </View>

        
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Money Distribution</Text>
          <PieChart
            data={pieData}
            width={width - 40}
            height={180}
            chartConfig={chartConfig}
            accessor={"population"}
            backgroundColor={"transparent"}
            paddingLeft={"15"}
            absolute
          />
        </View>

       
        <View style={styles.advisorCard}>
          <View style={styles.advisorHeader}>
            <MaterialCommunityIcons name="lightbulb-on" size={24} color="#f0c072" />
            <Text style={styles.advisorTitle}>Smart Advisor</Text>
          </View>
          <Text style={styles.advisorText}>{getSmartTip()}</Text>
        </View>

       
        <Text style={styles.sectionTitle}>Quick Breakdown</Text>
        <View style={styles.categoryItem}>
          <View style={[styles.catIcon, {backgroundColor: '#EBF2FF'}]}><MaterialCommunityIcons name="cart" size={20} color="#007AFF" /></View>
          <Text style={styles.catName}>Shopping & General</Text>
          <Text style={styles.catAmount}>₹{totalExpense}</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  scrollContent: { padding: 20 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 20 },
  
  card: { backgroundColor: '#FFF', borderRadius: 25, padding: 15, marginBottom: 20, elevation: 2 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  
  analysisCard: { backgroundColor: '#FFF', borderRadius: 25, padding: 20, marginBottom: 20, elevation: 3 },
  cardSubTitle: { fontSize: 14, fontWeight: '600', color: '#8E8E93', marginBottom: 15 },
  
  progressContainer: { marginBottom: 10 },
  barBackground: { height: 10, backgroundColor: '#F0F2F5', borderRadius: 5, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 5 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  labelText: { fontSize: 12, color: '#8E8E93', fontWeight: 'bold' },

  divider: { height: 1, backgroundColor: '#F0F2F5', marginVertical: 15 },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  gridItem: { width: '45%' },
  gridLabel: { fontSize: 12, color: '#8E8E93', marginBottom: 4 },
  gridValue: { fontSize: 18, fontWeight: 'bold' },

  advisorCard: { backgroundColor: '#1A1A1A', borderRadius: 20, padding: 20, marginBottom: 25 },
  advisorHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  advisorTitle: { color: '#f0c072', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
  advisorText: { color: 'rgba(255,255,255,0.7)', fontSize: 14, lineHeight: 20 },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#1A1A1A' },
  categoryItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 15, borderRadius: 18, marginBottom: 10 },
  catIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  catName: { flex: 1, marginLeft: 15, fontSize: 16, fontWeight: '600', color: '#1A1A1A' },
  catAmount: { fontSize: 16, fontWeight: 'bold', color: '#FF3B30' }
});

export default InsightsScreen;