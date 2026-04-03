import React, { createContext, useState, useContext, useEffect } from 'react';
import { 
  initDatabase, 
  insertTransaction, 
  fetchTransactions, 
  deleteTransactionDb, 
  clearAllTransactionsDb,
  insertGoal,
  fetchGoals,
  deleteGoalDb,
  updateGoalSaving
} from '../db/database';

const FinanceContext = createContext();

export const FinanceProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]); 

  
  useEffect(() => {
    try {
      initDatabase();
      refreshData();
    } catch (error) {
      console.error("Database initialization error:", error);
    }
  }, []);

  
  const refreshData = () => {
    const transData = fetchTransactions();
    const goalsData = fetchGoals(); 
    setTransactions(transData || []);
    setGoals(goalsData || []);
  };

 
  const addTransaction = (amount, type, category, note) => {
    const date = new Date().toISOString();
    insertTransaction(parseFloat(amount), type, category, note, date);
    refreshData(); 
  };

  
  const deleteTransaction = (id) => {
    deleteTransactionDb(id);
    refreshData();
  };

  
  const clearAllData = () => {
    try {
      clearAllTransactionsDb();
      refreshData(); 
    } catch (error) {
      console.error("Error clearing database:", error);
    }
  };

  

  const addGoal = (name, target, icon) => {
    insertGoal(name, target, icon);
    refreshData();
  };

  const deleteGoal = (id) => {
    deleteGoalDb(id);
    refreshData();
  };

  
  const saveToGoal = (goalId, amount, goalName) => {
    
    updateGoalSaving(goalId, parseFloat(amount));
    
    
    const date = new Date().toISOString();
    insertTransaction(
      parseFloat(amount), 
      'Expense', 
      'Savings', 
      `Saved for ${goalName}`, 
      date
    );
    
    refreshData(); 
  };

  
  
  const totalIncome = transactions
    .filter((t) => t.type === 'Income')
    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'Expense')
    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

  const balance = totalIncome - totalExpense;

  return (
    <FinanceContext.Provider 
      value={{ 
        transactions, 
        goals, 
        addTransaction, 
        deleteTransaction, 
        addGoal, 
        deleteGoal,
        saveToGoal, 
        clearAllData, 
        balance, 
        totalIncome, 
        totalExpense 
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => useContext(FinanceContext);