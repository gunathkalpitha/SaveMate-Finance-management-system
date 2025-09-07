import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUser } from 'react-icons/fa';
import axios from 'axios';
import './DashboardPage.css';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChatBox } from '../ChatBox';
import { FaComments, FaBell } from 'react-icons/fa';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [transactionType, setTransactionType] = useState('donate');
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [activeTab, setActiveTab] = useState('home');
  const [splitResult, setSplitResult] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [editAmount, setEditAmount] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [chatVisible, setChatVisible] = useState(false);
  const [members, setMembers] = useState([]);


  const loggedInUser = JSON.parse(localStorage.getItem('user')) || {};
  const userName = loggedInUser.name || 'Guest';
  const API_URL = "http://localhost:5000/api/transactions";

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const profileDropdownRef = useRef(null);

  // Pie chart data
  const pieData = [
    { name: 'Donations', value: transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0) },
    { name: 'Withdrawals', value: transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0) }
  ];

  const COLORS = ['#4CAF50', '#FF5722']; // Green for donation, Red for withdrawal

  // Fetch transactions
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await axios.get(API_URL);
        setTransactions(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchTransactions();
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

useEffect(() => {
  const fetchMembers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/members"); // your members APi
            const teamMembers = res.data.filter(m => m.accountType === "team"); // only team
      setMembers(teamMembers); 
    } catch (err) {
      console.error(err);
    }
  };
  fetchMembers();
}, []);

  // Access control
  useEffect(() => {
    if (!loggedInUser || loggedInUser.accountType !== 'team') {
      alert('Logout sucessfully!');
      navigate('/');
    }
  }, [loggedInUser, navigate]);

  const totalFunds = transactions.reduce((sum, t) => sum + t.amount, 0);

  const handleDropdownSelect = (option) => {
    setDropdownOpen(false);
    if (option === 'profile') setActiveTab('profile');
    else if (option === 'logout') handleLogout();
    else alert(`${option} settings clicked`);
  };

  // EDIT FUNCTIONS
  const handleEditStart = (index) => {
    const transaction = transactions[index];
    if (transaction.member !== userName) {
      alert("You can only edit your own transactions.");
      return;
    }
    setEditIndex(index);
    setEditAmount(Math.abs(transaction.amount));
    setEditDescription(transaction.note);
  };

  const handleEditCancel = () => {
    setEditIndex(null);
    setEditAmount('');
    setEditDescription('');
  };

  const handleEditSave = async () => {
    const transaction = transactions[editIndex];
    if (transaction.member !== userName) {
      alert("You can only edit your own transactions.");
      return;  
    }
  const parsedAmount = parseFloat(editAmount);

  // --- calculate current balance excluding the transaction being edited ---
  const currentBalance = transactions.reduce((acc, tx, i) => {
    if (i === editIndex) return acc; // exclude current transaction
    return acc + tx.amount;
  }, 0);

      // --- check if edited withdrawal exceeds balance ---
  if (transaction.amount < 0 && parsedAmount > currentBalance) {
    alert(`Balance is not enough to update this withdrawal. Available: Rs.${currentBalance}`);
    return;
  }

  
    const updatedTransaction = {
      ...transaction,
      amount: transaction.amount < 0 ? -Math.abs(editAmount) : parseFloat(editAmount),
      note: editDescription
    };
    try {
      await axios.put(`${API_URL}/${transaction._id}`, updatedTransaction);
      const updatedList = [...transactions];
      updatedList[editIndex] = updatedTransaction;
      setTransactions(updatedList);
      handleEditCancel();
      alert("Transaction updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to update transaction.");
    }
  };

  const handleDelete = async (index) => {
    const transaction = transactions[index];
    if (transaction.member !== userName) {
      alert("You can only delete your own transactions.");
      return;
    }
    if (!window.confirm(`Are you sure you want to delete Rs.${Math.abs(transaction.amount)}?`)) return;

    try {
      await axios.delete(`${API_URL}/${transaction._id}`);
      setTransactions(transactions.filter((_, i) => i !== index));
      alert('Transaction deleted successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to delete transaction.');
    }
  };

  const handleTransaction = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      alert('Enter a valid amount.');
      return;
    }
    
  const parsedAmount = parseFloat(amount);
     // --- calculate current balance ---
  const currentBalance = transactions.reduce((acc, tx) => acc + tx.amount, 0);

  // --- check withdrawal validity ---
  if (transactionType === 'withdraw' && parsedAmount > currentBalance) {
    alert('Balance is not enough to withdraw this amount.');
    return;
  }

    
    const finalAmount = transactionType === 'withdraw' ? -Math.abs(parseFloat(amount)) : parseFloat(amount);
    const newTransaction = {
      member: userName,
      amount: finalAmount,
      note: description || (transactionType === 'withdraw' ? 'withdrawal' : 'donation')
    };
  
    try {
      const res = await axios.post(API_URL, newTransaction);
      setTransactions([res.data, ...transactions]);
      alert(`${transactionType === 'withdraw' ? 'Withdrawn' : 'Donated'} Rs.${Math.abs(finalAmount)} successfully!`);
      setAmount('');
      setDescription('');
      setTransactionType('donate');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSplitExpense = (e) => {
    e.preventDefault();
    if (!withdrawalAmount || selectedMembers.length === 0) return;
    const amountPerMember = parseFloat(withdrawalAmount) / selectedMembers.length;
    setSplitResult({ total: withdrawalAmount, perMember: amountPerMember.toFixed(2), members: selectedMembers });
    setWithdrawalAmount('');
    setSelectedMembers([]);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setDropdownOpen(false);
    navigate('/');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <>
            <div className="left-column">
              <section className="manage-funds">
                <h2>Manage Funds</h2>
                <form onSubmit={handleTransaction}>
                  <div className="form-group">
                    <label>Transaction Type</label>
                    <select value={transactionType} onChange={(e) => setTransactionType(e.target.value)}>
                      <option value="donate">Donate</option>
                      <option value="withdraw">Withdraw</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Enter amount (LKR)</label>
                    <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter description" />
                  </div>
                  <button type="submit" className={transactionType === 'withdraw' ? 'withdraw-btn' : 'submit-btn'}>
                    {transactionType === 'withdraw' ? 'Withdraw' : 'Donate'}
                  </button>
                </form>
              </section>

              <section className="transaction-history">
                <h2>Transaction History</h2>
                <div className="transactions-list">
                  {transactions.map((t, i) => {
                    const isOwner = t.member === userName;
                    return (
                      <div key={i} className="transaction-item">
                        {editIndex === i ? (
                          <div>
                            <input type="number" value={editAmount} onChange={(e) => setEditAmount(e.target.value)} style={{ width: '100px', marginRight: '10px' }} />
                            <input type="text" value={editDescription} onChange={(e) => setEditDescription(e.target.value)} placeholder="Description" style={{ width: '200px', marginRight: '10px' }} />
                            <button onClick={handleEditSave} style={{ marginRight: '5px' }}>Save</button>
                            <button onClick={handleEditCancel}>Cancel</button>
                          </div>
                        ) : (
                          <>
                            <div className="transaction-details" style={{ display: 'inline-block', width: '70%' }}>
                              {t.member} {t.amount > 0 ? 'donated' : 'withdrew'} Rs. {Math.abs(t.amount).toFixed(2)} on {new Date(t.date).toLocaleString()} - {t.note}
                            </div>
                            <div
                              style={{
                                display: 'inline-block',
                                filter: isOwner ? 'none' : 'blur(3px)',
                                pointerEvents: isOwner ? 'auto' : 'none',
                                marginLeft: '10px'
                              }}
                            >
                              <button onClick={() => handleEditStart(i)} className="edit-btn">Edit</button>
                              <button onClick={() => handleDelete(i)} className="delete-btn">Delete</button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            <div className="right-column">
              <section className="funds-pie-chart">
                <h2>Funds Overview</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      label
                      animationDuration={1000}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </section>

              {/* Chat */}
              <button className="open-chat-btn" onClick={() => setChatVisible(true)}>
                <FaComments style={{ marginRight: '8px' }} />
                Chat with Members
              </button>

              {chatVisible && (
                <div className="chat-window-wrapper">
                  <div className="chat-window-header">
                    <span>Chat</span>
                    <button className="close-btn" onClick={() => setChatVisible(false)}>×</button>
                  </div>
                  <ChatBox loggedInUser={loggedInUser} />
                </div>
              )}
              

              
             <section className="split-expense">
  <h2>Split Expense</h2>
  <form onSubmit={handleSplitExpense}>
    <div className="form-group">
      <label>Total Withdrawal (LKR)</label>
      <input
        type="number"
        value={withdrawalAmount}
        onChange={(e) => setWithdrawalAmount(e.target.value)}
        placeholder="0.00"
        required
      />
    </div>
   <div className="form-group">
  <label>Select Members</label>
  <div className="checkbox-list">
    {members.map((m) => (
      <label key={m._id} style={{ display: "block", marginBottom: "6px" }}>
        <input
          type="checkbox"
          value={m.name}
          checked={selectedMembers.includes(m.name)}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedMembers([...selectedMembers, m.name]);
            } else {
              setSelectedMembers(selectedMembers.filter((sm) => sm !== m.name));
            }
          }}
        />
        {m.name}
      </label>
    ))}
  </div>
</div>

    <button type="submit" className="calculate-btn">Calculate Split</button>
  </form>

  {splitResult && (
    <div className="split-result">
      <h3>Split Result</h3>
      <p>Total: Rs.{splitResult.total}</p>
      <p>Per Member: Rs.{splitResult.perMember}</p>
      <p>Members: {splitResult.members.join(', ')}</p>
    </div>
  )}
</section>

            </div>
          </>
        );
      case 'profile':
        return (
          <div className="profile-content">
            <h2>Your Profile</h2>
            <div className="profile-info">
              <div className="profile-avatar"><span>{userName?.charAt(0)}</span></div>
              <div className="profile-details">
                <p><strong>Name:</strong> {userName}</p>
                <p><strong>Email:</strong> {loggedInUser.email}</p>
                <p><strong>Account Type:</strong> {loggedInUser.accountType}</p>
                <p><strong>Joined:</strong> {new Date().toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        );
      default:
        return <div className="tab-content">Coming Soon</div>;
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="logo"><span className="save">Save</span><span className="mate">mate</span></div>
        <nav className="main-nav">
          <span className={activeTab === 'home' ? 'active' : ''} onClick={() => setActiveTab('home')}>Home</span> | 
          <span className={activeTab === 'services' ? 'active' : ''} onClick={() => setActiveTab('services')}>Services</span> | 
          <span className={activeTab === 'transactions' ? 'active' : ''} onClick={() => setActiveTab('transactions')}>Transactions</span> | 
          <span className={activeTab === 'goals' ? 'active' : ''} onClick={() => setActiveTab('goals')}>Goals</span> | 
          <div className="profile-icon" onClick={() => setDropdownOpen(!dropdownOpen)} ref={profileDropdownRef}>
            <FaUser />
            {dropdownOpen && (
              <div className="dropdown-menu">
                <div className="dropdown-item" onClick={() => handleDropdownSelect('profile')}>Profile</div>
                <div className="dropdown-item" onClick={() => handleDropdownSelect('Account')}>Account Settings</div>
                <div className="dropdown-item" onClick={() => handleDropdownSelect('Notifications')}>Notification Settings</div>
                <div className="dropdown-item" onClick={() => handleDropdownSelect('Privacy')}>Privacy Settings</div>
                <div className="dropdown-item logout-item" onClick={() => handleDropdownSelect('logout')}>Logout</div>
              </div>
            )}
          </div>
        </nav>
      </header>

      <section className="welcome-section">
        <div className="welcome-message">
          <h1>Welcome, {userName}</h1>
          <div className="total-funds">Total funds: Rs.{totalFunds.toFixed(2)}</div>
        </div>

        {/* Just Bell Icon */}
        <div className="notification-bell">
          <FaBell className="bell-icon" />
        </div>
      </section>

      <div className="dashboard-content">{renderContent()}</div>
    </div>
  );
};
