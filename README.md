Personal Finance Companion
A polished, lightweight, and intuitive mobile application built to help users track their daily expenses, manage savings goals, and visualize financial habits.

Overview
This project was developed as a practical assignment to demonstrate mobile engineering skills, focusing on Product Thinking, State Management, and User Experience. Unlike a standard banking app, this is a personal companion designed for everyday use with a focus on simplicity and engagement.

Key Features
1.  Smart Home Dashboard
Instant Summary: View current balance, total income, and total expenses at a glance.

Budget Progress: A visual indicator showing monthly spending percentage relative to income.

Quick Activity: Access the last 5 transactions instantly.

2.  Transaction Management
Full CRUD: Users can add, view, and delete financial entries.

Detailed Records: Each entry includes amount, type (Income/Expense), custom notes, and automatic date stamping.

Fast Entry: A custom animated "Floating Plus Button" for quick access to the entry form.

3.  Savings Goals (Engagement Feature)
Goal Tracker: Set specific targets like "New Laptop" or "Travel Fund."

Real-time Transfer: Users can "move" money from their wallet balance to a specific goal.

## Data Deletion
This app stores all user data (Name and Financial Transactions) locally on the user's device using SQLite and AsyncStorage. We do not store any data on our servers.
To delete all your data from the app, you can:
1. Go to **Settings > Apps > Personal Accounting** on your Android device.
2. Select **Storage & Cache**.
3. Tap on **Clear Data** or **Clear Storage**.
4. Alternatively, **Uninstalling the app** will also permanently delete all your data.

Visual Progress: Dynamic progress bars that change color as you get closer to your target.

Celebration: An interactive alert when a goal is successfully completed.

4.  Advanced Insights
Visual Analytics: Integration of Line Charts for spending trends and Pie Charts for category distribution.

Smart Advisor: Context-aware tips that provide financial advice based on the user's current spending ratio.
