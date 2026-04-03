
import React, { useState, useRef, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, Modal, TouchableOpacity, StyleSheet, Animated, Pressable, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 
import AsyncStorage from '@react-native-async-storage/async-storage';

import { FinanceProvider, useFinance } from './src/context/FinanceContext';
import HomeScreen from './src/screens/HomeScreen';
import TransactionsScreen from './src/screens/TransactionsScreen';
import InsightsScreen from './src/screens/InsightsScreen';
import GoalsScreen from './src/screens/GoalsScreen';
import ProfileSetup from './src/screens/ProfileSetup';

const Tab = createBottomTabNavigator();
const AddPlaceholder = () => null;

const COLORS = {
  primary: '#f7cc86', 
  secondary: '#1A1A1A', 
  background: '#f0f2f5',
  white: '#ffffff',
  danger: '#FF3B30',
  success: '#34C759',
  text: '#1A1A1A'
};

function MainApp() {
  const [modalVisible, setModalVisible] = useState(false);
  const scaleValue = useRef(new Animated.Value(1)).current;
  
  const { addTransaction } = useFinance();
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState(''); 
  const [type, setType] = useState(null); 

 
  const animateButton = () => {
    setModalVisible(true);
    Animated.sequence([
      Animated.timing(scaleValue, { toValue: 0.85, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleValue, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
  };

  const handleSave = () => {
    if (!amount || isNaN(amount)) {
      Alert.alert("Error", "Please enter a valid amount.");
      return;
    }
    if (!type) {
      Alert.alert("Selection Required", "Please select Income or Expense.");
      return;
    }
    
    addTransaction(parseFloat(amount), type, "General", note); 
    
    setAmount('');
    setNote(''); 
    setType(null); 
    setModalVisible(false);
  };

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          tabBarShowLabel: false,
          tabBarStyle: styles.tabBar,
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.text,
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: '#b7b4b4d1',
        }}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ 
            tabBarIcon: ({color, focused}) => (
              <MaterialCommunityIcons name={focused ? "home-variant" : "home-variant-outline"} size={28} color={color}/> 
            )
          }} 
        />
        <Tab.Screen 
          name="Transactions" 
          component={TransactionsScreen} 
          options={{ 
            tabBarIcon: ({color, focused}) => (
              <MaterialCommunityIcons name={focused ? "swap-vertical-bold" : "swap-vertical"} size={28} color={color}/> 
            )
          }} 
        />
        
       
        <Tab.Screen 
          name="Add" 
          component={AddPlaceholder} 
          options={{
            tabBarIcon: () => (
              <Animated.View style={[styles.floatingButtonContainer, { transform: [{ scale: scaleValue }] }]}>
                <Pressable onPress={animateButton} style={styles.floatingButton}>
                  <MaterialCommunityIcons name="plus" size={36} color="#fff" />
                </Pressable>
              </Animated.View>
            ),
          }}
        />

        <Tab.Screen 
  name="Insights" 
  component={InsightsScreen} 
  options={{ 
    tabBarIcon: ({color, focused}) => (
      <MaterialCommunityIcons 
        name={focused ? "chart-line" : "chart-line-variant"} 
        size={28} 
        color={color}
      /> 
    ) 
  }} 
/>

<Tab.Screen 
  name="Goals" 
  component={GoalsScreen} 
  options={{ 
    tabBarIcon: ({color, focused}) => (
      <MaterialCommunityIcons 
        name={focused ? "target" : "target-variant"} 
        size={28} 
        color={color}
      /> 
    ) 
  }} 
/>
      </Tab.Navigator>

     
      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          
          <Pressable style={styles.dismissArea} onPress={() => setModalVisible(false)} />

          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>New Entry</Text>
            
            <TextInput
              placeholder="₹ 0.00"
              keyboardType="numeric"
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              autoFocus={true}
              placeholderTextColor="#CCC"
            />

            <TextInput
              placeholder="What was this for? (e.g. Lunch, Salary)"
              style={styles.noteInput}
              value={note}
              onChangeText={setNote}
              placeholderTextColor="#999"
            />

            <View style={styles.typeRow}>
              <TouchableOpacity 
                activeOpacity={0.7}
                style={[
                  styles.typeBtn, 
                  type === 'Income' ? {backgroundColor: COLORS.success, borderColor: COLORS.success} : {borderColor: '#E0E0E0'}
                ]}
                onPress={() => setType('Income')}
              >
                <MaterialCommunityIcons 
                  name="arrow-down-bold-circle" 
                  size={20} 
                  color={type === 'Income' ? '#fff' : COLORS.success} 
                />
                <Text style={[styles.typeBtnText, {color: type === 'Income' ? '#fff' : '#666'}]}> Income</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                activeOpacity={0.7}
                style={[
                  styles.typeBtn, 
                  type === 'Expense' ? {backgroundColor: COLORS.danger, borderColor: COLORS.danger} : {borderColor: '#E0E0E0'}
                ]}
                onPress={() => setType('Expense')}
              >
                <MaterialCommunityIcons 
                  name="arrow-up-bold-circle" 
                  size={20} 
                  color={type === 'Expense' ? '#fff' : COLORS.danger} 
                />
                <Text style={[styles.typeBtnText, {color: type === 'Expense' ? '#fff' : '#666'}]}> Expense</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={[styles.saveBtn, !type && {backgroundColor: '#CCC', elevation: 0}]} 
              onPress={handleSave}
              disabled={!type}
            >
              <Text style={styles.saveBtnText}>ADD TO LEDGER</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
              <Text style={{color: '#999', fontWeight: 'bold'}}>CANCEL</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </NavigationContainer>
  );
}

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [userName, setUserName] = useState(null);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const savedName = await AsyncStorage.getItem('userName');
        if (savedName) setUserName(savedName);
      } catch (e) {
        console.log("Error fetching user", e);
      } finally {
        setIsReady(true);
      }
    };
    checkUser();
  }, []);

  if (!isReady) return null;

  if (!userName) {
    return <ProfileSetup onComplete={(name) => setUserName(name)} />;
  }

  return (
    <FinanceProvider>
      <MainApp />
    </FinanceProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: { 
    position: 'absolute', bottom: 20, left: 20, right: 20, 
    borderRadius: 25, height: 45, elevation: 15,
    backgroundColor: COLORS.white, borderTopWidth: 0,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10,
  },
  floatingButtonContainer: {
    top: -12,
    elevation: 10,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
  },
  floatingButton: { 
    width: 64, height: 64, backgroundColor: COLORS.primary, 
    borderRadius: 32, justifyContent: 'center', alignItems: 'center', 
    borderWidth: 5, borderColor: COLORS.white,
  },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  dismissArea: { flex: 1 },
  modalContent: { 
    backgroundColor: COLORS.white, padding: 25, 
    borderTopLeftRadius: 35, borderTopRightRadius: 35, 
    minHeight: '60%', alignItems: 'center',
    elevation: 20
  },
  modalHandle: { width: 50, height: 6, backgroundColor: '#b33737', borderRadius: 10, marginBottom: 25 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 25, color: '#1A1A1A' },
  input: { width: '100%', borderBottomWidth: 1, borderColor: '#EEE', padding: 10, fontSize: 42, textAlign: 'center', marginBottom: 25, color: '#1A1A1A', fontWeight: '700' },
  noteInput: { width: '100%', backgroundColor: '#F5F7F9', padding: 18, borderRadius: 20, fontSize: 16, color: '#333', marginBottom: 25 },
  typeRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 35 },
  typeBtn: { flexDirection: 'row', padding: 15, borderRadius: 20, width: '48%', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', borderWidth: 1.5 },
  typeBtnText: { fontSize: 16, fontWeight: 'bold' },
  saveBtn: { backgroundColor: '#1A1A1A', padding: 20, borderRadius: 22, width: '100%', alignItems: 'center', elevation: 8 },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
  closeBtn: { marginTop: 25 }
});