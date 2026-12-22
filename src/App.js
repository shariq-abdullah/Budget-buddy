import React, { useState, useEffect } from 'react';
import { 
  Home, 
  BarChart3, 
  PieChart, 
  Settings, 
  Plus, 
  Trash2, 
  DollarSign, 
  TrendingUp,
  Calendar,
  Tag,
  Target,
  Zap,
  Shield,
  Award
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart as RechartsPieChart, 
  Pie,
  Cell 
} from 'recharts';
import './App.css';
import { api } from './api';

function localDay() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Form states
  const [newExpense, setNewExpense] = useState({
    description: '',
    amount: '',
    category: '',
    date: localDay()
  });

  const [newBudget, setNewBudget] = useState({
    category: '',
    amount: ''
  });

  // Animation trigger
  useEffect(() => {
    if (activeTab === 'home') {
      setIsVisible(true);
    }
  }, [activeTab]);

  // Fetch data functions
  const fetchExpenses = async () => {
    try {
      const response = await api('/api/expenses');
      if (!response.ok) throw new Error('Could not load your records.');
      const data = await response.json();
      setExpenses(data);
    } catch (error) {
      setErrorMessage(error.message || 'The request failed. Please try again.');
      console.error('Error fetching expenses:', error);
    }
  };

  const fetchBudgets = async () => {
    try {
      const response = await api('/api/budgets');
      if (!response.ok) throw new Error('Could not load your records.');
      const data = await response.json();
      setBudgets(data);
    } catch (error) {
      setErrorMessage(error.message || 'The request failed. Please try again.');
      console.error('Error fetching budgets:', error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const [categoryResponse, monthlyResponse] = await Promise.all([
        api('/api/analytics/categories'),
        api('/api/analytics/monthly')
      ]);
      
      if (!categoryResponse.ok || !monthlyResponse.ok) throw new Error('Reports are unavailable.');
      const categoryData = await categoryResponse.json();
      const monthlyData = await monthlyResponse.json();
      
      setCategoryData(categoryData);
      setMonthlyData(monthlyData);
    } catch (error) {
      setErrorMessage(error.message || 'The request failed. Please try again.');
      console.error('Error fetching analytics:', error);
    }
  };

  useEffect(() => {
    fetchExpenses();
    fetchBudgets();
    fetchAnalytics();
  }, []);

  // Add expense
  const handleAddExpense = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);
    
    try {
      const response = await api('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newExpense)
      });
      
      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error || 'Could not save this change.');
      }
      if (response.ok) {
        setNewExpense({
          description: '',
          amount: '',
          category: '',
          date: localDay()
        });
        fetchExpenses();
        fetchBudgets();
        fetchAnalytics();
      }
    } catch (error) {
      setErrorMessage(error.message || 'The request failed. Please try again.');
      console.error('Error adding expense:', error);
    }
    
    setLoading(false);
  };

  // Delete expense
  const handleDeleteExpense = async (id) => {
    setErrorMessage('');
    try {
      const response = await api(`/api/expenses/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error || 'Could not save this change.');
      }
      if (response.ok) {
        fetchExpenses();
        fetchBudgets();
        fetchAnalytics();
      }
    } catch (error) {
      setErrorMessage(error.message || 'The request failed. Please try again.');
      console.error('Error deleting expense:', error);
    }
  };

  // Add budget
  const handleAddBudget = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);
    
    try {
      const response = await api('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBudget)
      });
      
      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error || 'Could not save this change.');
      }
      if (response.ok) {
        setNewBudget({ category: '', amount: '' });
        fetchBudgets();
      }
    } catch (error) {
      setErrorMessage(error.message || 'The request failed. Please try again.');
      console.error('Error adding budget:', error);
    }
    
    setLoading(false);
  };

  // Calculate totals
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalBudget = budgets.reduce((sum, budget) => sum + budget.amount, 0);
  const remainingBudget = totalBudget - totalExpenses;

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <h1 className="logo">💰 BudgetBuddy</h1>
          <nav className="nav">
            <button 
              className={`nav-btn ${activeTab === 'home' ? 'active' : ''}`}
              onClick={() => setActiveTab('home')}
            >
              <Home size={20} />
              Home
            </button>
            <button 
              className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <BarChart3 size={20} />
              Dashboard
            </button>
            <button 
              className={`nav-btn ${activeTab === 'reports' ? 'active' : ''}`}
              onClick={() => setActiveTab('reports')}
            >
              <PieChart size={20} />
              Reports
            </button>
            <button 
              className={`nav-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <Settings size={20} />
              Settings
            </button>
          </nav>
        </div>
      </header>

      <main className="main">
        {errorMessage && <p role="alert" className="card">{errorMessage}</p>}
        {activeTab === 'home' && (
          <div className="home">
            <div className={`hero ${isVisible ? 'hero-visible' : ''}`}>
              <div className="hero-content">
                <h2 className="hero-title">Take Control of Your Finances</h2>
                <p className="hero-subtitle">Track expenses, set budgets, and visualize your spending—all in one place with powerful insights and beautiful analytics.</p>
                
               <div className="stats-grid">
                  <div className="stat-card stat-card-1">
                    <div className="stat-icon-wrapper">
                      <DollarSign className="stat-icon" />
                    </div>
                    <div className="stat-content">
                      <h3 className="stat-number">${totalExpenses.toFixed(2)}</h3>
                      <p className="stat-label">Total Expenses</p>
                      <p className="stat-sublabel">All recorded expenses</p>
                    </div>
                    <div className="stat-decoration"></div>
                  </div>
                  
                  <div className="stat-card stat-card-2">
                    <div className="stat-icon-wrapper">
                      <TrendingUp className="stat-icon" />
                    </div>
                    <div className="stat-content">
                      <h3 className="stat-number">${totalBudget.toFixed(2)}</h3>
                      <p className="stat-label">Total Budget</p>
                      <p className="stat-sublabel">Budget limit</p>
                    </div>
                    <div className="stat-decoration"></div>
                  </div>
                  
                  <div className="stat-card stat-card-3">
                    <div className="stat-icon-wrapper">
                      <Target className="stat-icon" />
                    </div>
                    <div className="stat-content">
                      <h3 className="stat-number" style={{color: remainingBudget >= 0 ? '#2ed573' : '#ff4757'}}>
                        ${Math.abs(remainingBudget).toFixed(2)}
                      </h3>
                      <p className="stat-label">{remainingBudget >= 0 ? 'Remaining' : 'Over Budget'}</p>
                      <p className="stat-sublabel">{remainingBudget >= 0 ? 'Available to spend' : 'Exceeded by'}</p>
                    </div>
                    <div className="stat-decoration"></div>
                  </div>
                </div>
                <div className="features-grid">
                  <div className="feature-card">
                    <Zap className="feature-icon" />
                    <h4>Real-time Tracking</h4>
                    <p>Monitor your spending as it happens with instant updates.</p>
                  </div>
                  <div className="feature-card">
                    <Shield className="feature-icon" />
                    <div>
                      <h4>Smart Budgeting</h4>
                      <p>Set category budgets and track your progress.</p>
                    </div>
                  </div>
                  <div className="feature-card">
                    <Award className="feature-icon" />
                    <div>
                      <h4>Detailed Analytics</h4>
                      <p>Get insights with beautiful charts and comprehensive spending reports.</p>
                    </div>
                  </div>
                </div>
                
                <div className="cta-section">
                  <button 
                    className="cta-btn cta-primary"
                    onClick={() => setActiveTab('dashboard')}
                  >
                    <Plus size={20} />
                    Get Started Now
                  </button>
                  <button 
                    className="cta-btn cta-secondary"
                    onClick={() => setActiveTab('reports')}
                  >
                    <BarChart3 size={20} />
                    View Reports
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="dashboard">
            <div className="dashboard-grid">
              <div className="card">
                <h3>Add New Expense</h3>
                <form onSubmit={handleAddExpense} className="expense-form">
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="Description"
                      value={newExpense.description}
                      onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-row">
                    <input
                      type="number"
                      step="0.01" min="0.01"
                      placeholder="Amount"
                      value={newExpense.amount}
                      onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                      required
                    />
                    <select
                      value={newExpense.category}
                      onChange={(e) => setNewExpense({...newExpense, category: e.target.value})}
                      required
                    >
                      <option value="">Category</option>
                      <option value="Food">Food</option>
                      <option value="Transportation">Transportation</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Utilities">Utilities</option>
                      <option value="Shopping">Shopping</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <input
                    type="date"
                    value={newExpense.date}
                    onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                    required
                  />
                  <button type="submit" className="submit-btn" disabled={loading}>
                    <Plus size={16} />
                    {loading ? 'Adding...' : 'Add Expense'}
                  </button>
                </form>
              </div>

              <div className="card">
                <h3>All Expenses</h3>
                <div className="expenses-list">
                  {expenses.map(expense => (
                    <div key={expense.id} className="expense-item">
                      <div className="expense-info">
                        <div className="expense-desc">{expense.description}</div>
                        <div className="expense-meta">
                          <Tag size={14} />
                          {expense.category}
                          <Calendar size={14} />
                          {expense.date}
                        </div>
                      </div>
                      <div className="expense-amount">${expense.amount.toFixed(2)}</div>
                      <button 
                        className="delete-btn" aria-label={`Delete ${expense.description}`}
                        onClick={() => handleDeleteExpense(expense.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card budget-card">
                <h3>Budget Progress</h3>
                <div className="budget-list">
                  {budgets.map(budget => {
                    const percentage = budget.amount > 0 ? (budget.spent / budget.amount) * 100 : 0;
                    return (
                      <div key={budget.id} className="budget-item">
                        <div className="budget-header">
                          <span>{budget.category}</span>
                          <span>${budget.spent.toFixed(2)}/${budget.amount.toFixed(2)}</span>
                        </div>
                        <div className="progress-bar">
                          <div 
                            className="progress-fill"
                            style={{ 
                              width: `${Math.min(percentage, 100)}%`,
                              backgroundColor: percentage > 90 ? '#ff4757' : percentage > 70 ? '#ffa502' : '#2ed573'
                            }}
                          ></div>
                        </div>
                        <div className="budget-percentage">{percentage.toFixed(1)}%</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
  <div className="reports">
    <div className="reports-grid">
      <div className="card chart-card">
        <h3>Monthly Spending Trend</h3>
        <div className="chart-container">
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
                <Line type="monotone" dataKey="total" stroke="#667eea" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No data available</div>
          )}
        </div>
      </div>

      <div className="card chart-card">
        <h3>Spending by Category</h3>
        <div className="chart-container">
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="total"
                  label={({category, percent}) => `${category} ${(percent * 100).toFixed(0)}%`}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </RechartsPieChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No spending data available</div>
          )}
        </div>
      </div>
    </div>
  </div>
)}

        {activeTab === 'settings' && (
          <div className="settings">
            <div className="card">
              <h3>Manage Budgets</h3>
              <form onSubmit={handleAddBudget} className="budget-form">
                <div className="form-row">
                  <select
                    value={newBudget.category}
                    onChange={(e) => setNewBudget({...newBudget, category: e.target.value})}
                    required
                  >
                    <option value="">Select Category</option>
                    <option value="Food">Food</option>
                    <option value="Transportation">Transportation</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Other">Other</option>
                  </select>
                  <input
                    type="number"
                    step="0.01" min="0.01"
                    placeholder="Budget Amount"
                    value={newBudget.amount}
                    onChange={(e) => setNewBudget({...newBudget, amount: e.target.value})}
                    required
                  />
                </div>
                <button type="submit" className="submit-btn" disabled={loading}>
                  <Plus size={16} />
                  {loading ? 'Saving...' : 'Set Budget'}
                </button>
              </form>

              <div className="current-budgets">
                <h4>Current Budgets</h4>
                {budgets.map(budget => (
                  <div key={budget.id} className="budget-summary">
                    <span>{budget.category}: ${budget.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>&copy; 2025 BudgetBuddy. All rights reserved.</p>
        {process.env.REACT_APP_STORAGE_MODE === 'local' && <p>GitHub Pages demo — data is stored in this browser only. Use fictional expenses.</p>}
      </footer>
    </div>
  );
}

export default App;