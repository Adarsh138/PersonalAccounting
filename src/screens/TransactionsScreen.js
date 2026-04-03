
import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Alert, SectionList } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFinance } from '../context/FinanceContext';

const TransactionsScreen = () => {
  const { transactions, deleteTransaction } = useFinance();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('All');

  
  const groupedTransactions = useMemo(() => {
    
    const filtered = transactions.filter((item) => {
      const matchesSearch = (item.note || "").toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = filter === 'All' ? true : item.type === filter;
      return matchesSearch && matchesFilter;
    });

   
    const groups = filtered.reduce((sections, item) => {
      const date = new Date(item.date).toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric'
      });
      
      const existingSection = sections.find(section => section.title === date);
      if (existingSection) {
        existingSection.data.push(item);
      } else {
        sections.push({ title: date, data: [item] });
      }
      return sections;
    }, []);

    return groups;
  }, [transactions, searchQuery, filter]);

  
  const filteredTotal = useMemo(() => {
    return groupedTransactions.reduce((total, section) => {
      return total + section.data.reduce((subTotal, item) => subTotal + item.amount, 0);
    }, 0);
  }, [groupedTransactions]);

  const handleDelete = (id) => {
    Alert.alert("Delete?", "Are you sure you want to delete this transaction?", [
      { text: "No" },
      { text: "Yes, Delete", style: "destructive", onPress: () => deleteTransaction(id) }
    ]);
  };

  return (
    <View style={styles.container}>
      
      <View style={styles.summaryCard}>
        <View>
          <Text style={styles.summaryLabel}>{filter} Total</Text>
          <Text style={styles.summaryAmount}>₹{filteredTotal.toLocaleString()}</Text>
        </View>
        <MaterialCommunityIcons name="finance" size={40} color="rgba(255,255,255,0.2)" />
      </View>

     
      <View style={styles.controls}>
        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={20} color="#999" />
          <TextInput
            placeholder="Search transactions..."
            style={styles.input}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <View style={styles.filterRow}>
          {['All', 'Income', 'Expense'].map((tab) => (
            <TouchableOpacity 
              key={tab} 
              onPress={() => setFilter(tab)}
              style={[styles.tab, filter === tab && styles.activeTab]}
            >
              <Text style={[styles.tabText, filter === tab && styles.activeTabText]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

     
      <SectionList
        sections={groupedTransactions}
        keyExtractor={(item) => item.id.toString()}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.sectionHeader}>{title}</Text>
        )}
        renderItem={({ item }) => (
          <View style={styles.itemCard}>
            <View style={[styles.iconCircle, { backgroundColor: item.type === 'Income' ? '#E8F9EE' : '#FEEBEB' }]}>
              <MaterialCommunityIcons 
                name={item.type === 'Income' ? 'plus' : 'minus'} 
                size={20} color={item.type === 'Income' ? '#34C759' : '#FF3B30'} 
              />
            </View>
            <View style={styles.itemDetails}>
              <Text style={styles.itemNote}>{item.note || "General"}</Text>
              <Text style={styles.itemType}>{item.type}</Text>
            </View>
            <View style={styles.itemRight}>
              <Text style={[styles.itemAmount, { color: item.type === 'Income' ? '#34C759' : '#1A1A1A' }]}>
                {item.type === 'Income' ? '+' : '-'} ₹{item.amount}
              </Text>
              <TouchableOpacity onPress={() => handleDelete(item.id)}>
                <MaterialCommunityIcons name="delete-outline" size={18} color="#CCC" />
              </TouchableOpacity>
            </View>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 120 }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="text-search-variant" size={60} color="#EEE" />
            <Text style={{ color: '#999', marginTop: 10 }}>No transactions found</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  summaryCard: { 
    backgroundColor: '#1A1A1A', 
    margin: 15, 
    padding: 20, 
    borderRadius: 20, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  summaryLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
  summaryAmount: { color: '#f0c072', fontSize: 24, fontWeight: 'bold' },
  
  controls: { backgroundColor: '#FFF', paddingBottom: 10, borderBottomLeftRadius: 25, borderBottomRightRadius: 25, elevation: 2 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F2F5', margin: 15, paddingHorizontal: 15, borderRadius: 12, height: 45 },
  input: { flex: 1, marginLeft: 10, fontSize: 15 },
  
  filterRow: { flexDirection: 'row', paddingHorizontal: 15 },
  tab: { paddingVertical: 6, paddingHorizontal: 15, borderRadius: 15, marginRight: 8, backgroundColor: '#F0F2F5' },
  activeTab: { backgroundColor: '#f0c072' },
  tabText: { fontSize: 13, fontWeight: 'bold', color: '#888' },
  activeTabText: { color: '#FFF' },

  sectionHeader: { fontSize: 14, fontWeight: 'bold', color: '#8E8E93', marginTop: 25, marginHorizontal: 20, marginBottom: 10 },
  itemCard: { flexDirection: 'row', backgroundColor: '#FFF', marginHorizontal: 15, padding: 15, borderRadius: 18, alignItems: 'center', marginBottom: 8, elevation: 1 },
  iconCircle: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  itemDetails: { flex: 1, marginLeft: 12 },
  itemNote: { fontSize: 16, fontWeight: '600', color: '#1A1A1A' },
  itemType: { fontSize: 12, color: '#AAA', marginTop: 2 },
  itemRight: { alignItems: 'flex-end' },
  itemAmount: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  
  emptyState: { alignItems: 'center', marginTop: 60 }
});

export default TransactionsScreen;