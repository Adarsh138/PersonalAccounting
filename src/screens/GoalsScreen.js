
import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, ScrollView, 
  TouchableOpacity, Modal, TextInput, Alert 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFinance } from '../context/FinanceContext';

const GoalsScreen = () => {
  const { balance, goals, addGoal, deleteGoal, saveToGoal } = useFinance();
  
  const [goalModalVisible, setGoalModalVisible] = useState(false);
  const [saveModalVisible, setSaveModalVisible] = useState(false);
  
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [saveAmount, setSaveAmount] = useState('');

  const handleAddGoal = () => {
    if (!goalName || !goalTarget) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
    addGoal(goalName, parseFloat(goalTarget), "target");
    setGoalName('');
    setGoalTarget('');
    setGoalModalVisible(false);
  };

  const handleSaveMoney = () => {
    const amount = parseFloat(saveAmount);
    if (!amount || amount <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }
    if (amount > balance) {
      Alert.alert("Insufficient Balance", "You have insufficient balance.");
      return;
    }

    
    saveToGoal(selectedGoal.id, amount, selectedGoal.name);

    
    const totalNow = selectedGoal.saved + amount;
    if (totalNow >= selectedGoal.target) {
      setTimeout(() => {
        Alert.alert(
          "Congratulations! 🎉",
          `You've achieved your "${selectedGoal.name}" goal! Well done!`,
          [{ text: "Party Time! 🥳", style: "default" }]
        );
      }, 500);
    }

    setSaveAmount('');
    setSaveModalVisible(false);
    setSelectedGoal(null);
  };

  const confirmDelete = (id) => {
    Alert.alert("Delete Goal", "Are you sure you want to delete this goal?", [
      { text: "Cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteGoal(id) }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Savings Goals 🎯</Text>
          <View style={styles.balanceInfoCard}>
             <Text style={styles.infoLabel}>Wallet Balance</Text>
             <Text style={styles.infoAmount}>₹{balance.toLocaleString()}</Text>
          </View>
        </View>

        
        {goals.length === 0 && (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="target-variant" size={80} color="#E0E0E0" />
            <Text style={styles.emptyText}>No goals set yet. Start saving for your dreams!</Text>
          </View>
        )}

        {goals && goals.map((goal) => {
          const progress = Math.max(0, Math.min(goal.saved / goal.target, 1));
          const isAchieved = goal.saved >= goal.target;
          
         
          const barColor = isAchieved ? '#34C759' : (progress > 0.8 ? '#007AFF' : '#f0c072');

          return (
            <View key={goal.id} style={styles.goalCard}>
              <View style={styles.goalHeader}>
                <View style={[styles.iconCircle, {backgroundColor: isAchieved ? '#E8F9EE' : '#F8F9FE'}]}>
                  <MaterialCommunityIcons 
                    name={isAchieved ? "trophy" : (goal.icon || "target")} 
                    size={24} 
                    color={barColor} 
                  />
                </View>
                <View style={styles.goalInfo}>
                  <Text style={styles.goalName}>{goal.name}</Text>
                  <Text style={styles.goalTarget}>Target: ₹{goal.target.toLocaleString()}</Text>
                </View>
                
                <TouchableOpacity onPress={() => confirmDelete(goal.id)}>
                  <MaterialCommunityIcons name="trash-can-outline" size={22} color="#FF3B30" />
                </TouchableOpacity>
              </View>

              <View style={styles.progressTextRow}>
                 <Text style={styles.savedAmountText}>Saved: ₹{goal.saved.toLocaleString()}</Text>
                 <Text style={[styles.percentText, {color: barColor}]}>{Math.round(progress * 100)}%</Text>
              </View>

              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${progress * 100}%`, backgroundColor: barColor }]} />
              </View>
              
              <View style={styles.footerRow}>
                <Text style={styles.remainingText}>
                   {isAchieved ? "Goal Achieved! 🎉" : `Remaining: ₹${(goal.target - goal.saved).toLocaleString()}`}
                </Text>
                
                {!isAchieved && (
                  <TouchableOpacity 
                    style={styles.addMoneyBtn}
                    onPress={() => {
                      setSelectedGoal(goal);
                      setSaveModalVisible(true);
                    }}
                  >
                    <MaterialCommunityIcons name="plus" size={16} color="#34C759" />
                    <Text style={styles.addMoneyText}>Add Savings</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}

        <TouchableOpacity onPress={() => setGoalModalVisible(true)} style={styles.addGoalBtn}>
          <MaterialCommunityIcons name="plus-circle-outline" size={24} color="#fff" />
          <Text style={styles.btnText}>Create New Goal</Text>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>

      
      <Modal visible={goalModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Set New Goal</Text>
            <TextInput 
              style={styles.input} placeholder="Goal Name" 
              value={goalName} onChangeText={setGoalName}
            />
            <TextInput 
              style={styles.input} placeholder="Target Amount" 
              keyboardType="numeric" value={goalTarget} onChangeText={setGoalTarget}
            />
            <TouchableOpacity style={styles.saveBtn} onPress={handleAddGoal}>
              <Text style={styles.saveBtnText}>CREATE GOAL</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setGoalModalVisible(false)} style={styles.cancelBtn}>
              <Text style={{color: '#FF3B30'}}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={saveModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Savings</Text>
            <TextInput 
              style={styles.input} placeholder="Amount (₹)" 
              keyboardType="numeric" value={saveAmount} onChangeText={setSaveAmount}
              autoFocus={true}
            />
            <TouchableOpacity style={[styles.saveBtn, {backgroundColor: '#34C759'}]} onPress={handleSaveMoney}>
              <Text style={styles.saveBtnText}>SAVE MONEY</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => {setSaveModalVisible(false); setSaveAmount('');}} style={styles.cancelBtn}>
              <Text style={{color: '#FF3B30'}}>Back</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  scrollContent: { padding: 20, flexGrow: 1 },
  header: { marginBottom: 25 },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 15 },
  balanceInfoCard: { backgroundColor: '#1A1A1A', padding: 20, borderRadius: 20, elevation: 5 },
  infoLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  infoAmount: { color: '#f0c072', fontSize: 24, fontWeight: 'bold' },
  
  goalCard: { 
    backgroundColor: '#FFF', 
    padding: 20, 
    borderRadius: 25, 
    marginBottom: 15, 
    elevation: 4, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  goalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconCircle: { width: 45, height: 45, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  goalInfo: { flex: 1, marginLeft: 15 },
  goalName: { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A' },
  goalTarget: { fontSize: 12, color: '#8E8E93' },
  
  progressTextRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, alignItems: 'flex-end' },
  savedAmountText: { fontSize: 14, fontWeight: 'bold', color: '#1A1A1A' },
  percentText: { fontSize: 14, fontWeight: 'bold' },

  progressBarBg: { height: 10, backgroundColor: '#F0F2F5', borderRadius: 5, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 5 },
  
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  remainingText: { fontSize: 12, color: '#8E8E93', fontWeight: '600' },
  addMoneyBtn: { backgroundColor: '#E8F9EE', flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, alignItems: 'center' },
  addMoneyText: { color: '#34C759', fontWeight: 'bold', fontSize: 13, marginLeft: 4 },

  addGoalBtn: { flexDirection: 'row', backgroundColor: '#1A1A1A', padding: 18, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  btnText: { color: '#FFF', fontWeight: 'bold', marginLeft: 10, fontSize: 16 },

  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 40, opacity: 0.6 },
  emptyText: { fontSize: 16, color: '#8E8E93', textAlign: 'center', marginTop: 10, paddingHorizontal: 40 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#FFF', padding: 25, borderRadius: 30, alignItems: 'center' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  input: { width: '100%', backgroundColor: '#F0F2F5', padding: 15, borderRadius: 15, marginBottom: 15, fontSize: 16 },
  saveBtn: { backgroundColor: '#f0c072', width: '100%', padding: 18, borderRadius: 15, alignItems: 'center' },
  saveBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  cancelBtn: { marginTop: 15 }
});

export default GoalsScreen;