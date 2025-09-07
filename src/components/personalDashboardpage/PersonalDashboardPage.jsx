import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaSignOutAlt,
  FaUser,
  FaBell,
  FaAppleAlt,
  FaHeartbeat,
  FaFileInvoice,
  FaEllipsisH,
} from "react-icons/fa";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import "./PersonalDashboardPage.css";

const API_URL = "http://localhost:5000/api/personal-transactions";

const PersonalDashboardPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("home");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const profileDropdownRef = useRef(null);

  const loggedInUser = JSON.parse(localStorage.getItem("user")) || {};
  const userName = loggedInUser.name || "";

  const [transactions, setTransactions] = useState([]);
  const [currentBalance, setCurrentBalance] = useState(0);
  const [liabilities, setLiabilities] = useState(0);
  const [totals, setTotals] = useState({ Food: 0, Health: 0, Bills: 0, Others: 0 });

  const [incomes, setIncomes] = useState([{ type: "Monthly Income", amount: "", desc: "" }]);
  const [expenses, setExpenses] = useState([{ category: "Food", amount: "", desc: "" }]);

  const [editIndex, setEditIndex] = useState(null);
  const [editAmount, setEditAmount] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingWasExpense, setEditingWasExpense] = useState(false);

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

  const pieData = [
    { name: "Food", value: totals.Food || 0 },
    { name: "Health", value: totals.Health || 0 },
    { name: "Bills", value: totals.Bills || 0 },
    { name: "Others", value: totals.Others || 0 },
  ];

  // --- Load summary and transactions ---
  useEffect(() => {
    if (!userName) {
      navigate("/"); // redirect if not logged in
      return;
    }

 const loadAll = async () => {
    try {
      const memberQuery = `?member=${encodeURIComponent(userName)}`;

      // Fetch summary first
      const sumRes = await fetch(`${API_URL}/summary${memberQuery}`);
      const sumData = await sumRes.json();

      const rawBalance = sumData.currentBalance || 0;
      let balance = rawBalance;
      let liability = 0;

      if (rawBalance < 0) {
        liability = Math.abs(rawBalance);
        balance = 0;
      }

      setCurrentBalance(balance);
      setLiabilities(liability);
      setTotals(sumData.totals || { Food: 0, Health: 0, Bills: 0, Others: 0 });

      // Then fetch all transactions
      const txRes = await fetch(`${API_URL}${memberQuery}`);
      const txData = await txRes.json();
      setTransactions(txData);
    } catch (err) {
      console.error("Error loading transactions and summary", err);
    }
  };

  loadAll();
}, [navigate, userName]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };
const refreshSummary = async () => {
  try {
    const sumRes = await fetch(`${API_URL}/summary?member=${encodeURIComponent(userName)}`);
    const sumData = await sumRes.json();

    const rawBalance = sumData.currentBalance || 0;
    let balance = rawBalance;
    let liability = 0;

    if (rawBalance < 0) {
      liability = Math.abs(rawBalance);
      balance = 0;
    }

    setCurrentBalance(balance);
    setLiabilities(liability);
    setTotals(sumData.totals || { Food: 0, Health: 0, Bills: 0, Others: 0 });
  } catch (err) {
    console.error(err);
  }
};


  // --- Add Income ---
  const handleIncomeSubmit = async (e) => {
    e.preventDefault();
    try {
      const newTxs = incomes.filter((inc) => parseFloat(inc.amount) > 0);
      const requests = newTxs.map((inc) =>
        fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            member: userName,
            amount: parseFloat(inc.amount),
            note: inc.desc || inc.type,
            category: "Income",
          }),
        }).then((r) => r.json())
      );
      const saved = await Promise.all(requests);
      setTransactions((prev) => [...saved, ...prev]);
      setIncomes([{ type: "Monthly Income", amount: "", desc: "" }]);
      await refreshSummary();
    } catch (err) {
      console.error(err);
    }
  };

  // --- Add Expense ---
  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    try {
      const newTxs = expenses.filter((exp) => parseFloat(exp.amount) > 0);
      const requests = newTxs.map((exp) =>
        fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            member: userName,
            amount: -Math.abs(parseFloat(exp.amount)),
            note: exp.desc || exp.category,
            category: exp.category,
          }),
        }).then((r) => r.json())
      );
      const saved = await Promise.all(requests);
      setTransactions((prev) => [...saved, ...prev]);
      setExpenses([{ category: "Food", amount: "", desc: "" }]);
      await refreshSummary();
    } catch (err) {
      console.error(err);
    }
  };

  // --- Edit Transaction ---
  const handleEditStart = (index) => {
    const t = transactions[index];
    setEditIndex(index);
    setEditingId(t._id);
    setEditAmount(Math.abs(t.amount));
    setEditDescription(t.note || "");
    setEditingWasExpense(t.amount < 0);
  };

  const handleEditCancel = () => {
    setEditIndex(null);
    setEditingId(null);
    setEditAmount("");
    setEditDescription("");
    setEditingWasExpense(false);
  };

  const handleEditSave = async () => {
  if (!editingId) return;
  try {
    const signedAmount = editingWasExpense ? -Math.abs(parseFloat(editAmount)) : parseFloat(editAmount);
    const res = await fetch(`${API_URL}/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ member: userName, amount: signedAmount, note: editDescription }),
    });
    if (!res.ok) throw new Error("Failed to update transaction");
    const updated = await res.json();

    setTransactions((prev) =>
      prev.map((t) => (t._id === editingId ? updated : t))
    );
    handleEditCancel();
    await refreshSummary();
  } catch (err) {
    console.error(err);
    alert("Error updating transaction");
  }
};


  // --- Delete Transaction ---
  const handleDelete = async (id) => {
  if (!window.confirm("Delete this transaction?")) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ member: userName }),
    });

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.message || "Failed to delete transaction");
    }

    setTransactions((prev) => prev.filter((t) => t._id !== id));
    await refreshSummary();
  } catch (err) {
    console.error(err);
    alert("Error deleting transaction: " + err.message);
  }
};

  // --- UI helpers ---
  const addIncome = () => setIncomes((s) => [...s, { type: "Other Income", amount: "", desc: "" }]);
  const addExpense = () => setExpenses((s) => [...s, { category: "Others", amount: "", desc: "" }]);
  const handleIncomeChange = (idx, field, value) =>
    setIncomes((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  const handleExpenseChange = (idx, field, value) =>
    setExpenses((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  const handleDropdownSelect = (option) => {
    setDropdownOpen(false);
    if (option === "logout") handleLogout();
    else alert(`${option} clicked`);
  };

  return (
    <div className="dashboard-container">
      {/* Nav Bar */}
      <header className="dashboard-header">
        <div className="logo">
          <span className="save">Save</span>
          <span className="mate">mate</span>
        </div>
        <nav className="main-nav">
          {["home", "services", "transactions", "goals"].map((tab) => (
            <span key={tab} className={activeTab === tab ? "active" : ""} onClick={() => setActiveTab(tab)}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </span>
          ))}
          <div className="profile-icon" onClick={() => setDropdownOpen(!dropdownOpen)} ref={profileDropdownRef}>
            <FaUser />
            {dropdownOpen && (
              <div className="dropdown-menu">
                <div className="dropdown-item" onClick={() => handleDropdownSelect("profile")}>Profile</div>
                <div className="dropdown-item" onClick={() => handleDropdownSelect("Settings")}>Settings</div>
                <div className="dropdown-item" onClick={handleLogout}><FaSignOutAlt /> Logout</div>
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* Welcome Section */}
      <section className="welcome-section">
        <div className="welcome-message"><h1>Welcome, {userName}</h1></div>
        <div className="notification-bell"><FaBell className="bell-icon" /></div>
      </section>

      {/* Balance & Liabilities */}
      <section className="finance-section">
        <div className="finance-card balance-card"><h3>Current Balance</h3><p>Rs. {currentBalance.toLocaleString()}</p></div>
        <div className="finance-card liability-card"><h3>Liabilities</h3><p>Rs. {liabilities.toLocaleString()}</p></div>
      </section>

      {/* Expense Cards */}
      <section className="expense-section">
        {["Food", "Health", "Bills", "Others"].map((cat) => {
          const icons = { Food: <FaAppleAlt />, Health: <FaHeartbeat />, Bills: <FaFileInvoice />, Others: <FaEllipsisH /> };
          return (<div key={cat} className={`expense-card ${cat.toLowerCase()}`}>{icons[cat]} <h4>{cat}</h4><p>Rs. {totals[cat]?.toLocaleString() ?? 0}</p></div>);
        })}
      </section>

      {/* Manage Funds */}
      <section className="manage-funds-section">
        <div className="manage-funds-content">
          <div className="manage-funds-forms">
            <h2>Manage Funds</h2>

            {/* Income Form */}
            <div className="section-title">Incomes</div>
            <form onSubmit={handleIncomeSubmit}>
              {incomes.map((income, idx) => (
                <div key={idx} className="form-row">
                  <input type="text" placeholder="Income Type" value={income.type} onChange={(e) => handleIncomeChange(idx, "type", e.target.value)} />
                  <input type="number" placeholder="Amount (LKR)" value={income.amount} onChange={(e) => handleIncomeChange(idx, "amount", e.target.value)} />
                  <input type="text" placeholder="Description (optional)" value={income.desc} onChange={(e) => handleIncomeChange(idx, "desc", e.target.value)} />
                </div>
              ))}
              <button type="button" className="add-btn" onClick={addIncome}>+ Add Income</button>
              <button type="submit" className="psubmit-btn">Submit Income</button>
            </form>

            {/* Expense Form */}
            <div className="section-title">Expenses</div>
            <form onSubmit={handleExpenseSubmit}>
              {expenses.map((expense, idx) => (
                <div key={idx} className="form-row">
                  <select value={expense.category} onChange={(e) => handleExpenseChange(idx, "category", e.target.value)}>
                    {["Food", "Health", "Bills", "Others"].map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input type="number" placeholder="Amount (LKR)" value={expense.amount} onChange={(e) => handleExpenseChange(idx, "amount", e.target.value)} />
                  <input type="text" placeholder="Description (optional)" value={expense.desc} onChange={(e) => handleExpenseChange(idx, "desc", e.target.value)} />
                </div>
              ))}
              <button type="button" className="add-btn" onClick={addExpense}>+ Add Expense</button>
              <button type="submit" className="psubmit-btn">Submit Expense</button>
            </form>
          </div>

          {/* Pie Chart */}
          <div className="funds-pie-chart">
            <h2>Funds Overview</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label animationDuration={500}>
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Transaction History */}
      <section className="ptransaction-history">
        <h2>Transaction History</h2>
        <div className="transactions-list">
          {transactions.map((t, i) => {
            const isEditing = editIndex === i;
            return (
              <div key={t._id} className="transaction-item">
                {isEditing ? (
                  <div>
                    <input type="number" value={editAmount} onChange={(e) => setEditAmount(e.target.value)} style={{ width: "100px", marginRight: "10px" }} />
                    <input type="text" value={editDescription} onChange={(e) => setEditDescription(e.target.value)} placeholder="Description" style={{ width: "200px", marginRight: "10px" }} />
                    <button onClick={handleEditSave} style={{ marginRight: "5px" }}>Save</button>
                    <button onClick={handleEditCancel}>Cancel</button>
                  </div>
                ) : (
                  <>
                    <div className="transaction-details" style={{ display: "inline-block", width: "70%" }}>
                      {t.amount > 0 ? "Added" : "Spent"} Rs. {Math.abs(t.amount).toFixed(2)} on {new Date(t.date).toLocaleString()} - {t.note}
                    </div>
                    <div style={{ display: "inline-block", marginLeft: "10px" }}>
                      <button onClick={() => handleEditStart(i)} className="edit-btn">Edit</button>
                      <button onClick={() => handleDelete(t._id)} className="delete-btn">Delete</button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default PersonalDashboardPage;
