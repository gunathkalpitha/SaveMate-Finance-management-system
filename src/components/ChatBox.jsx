import React, { useState, useEffect } from 'react';
import axios from 'axios';

export const ChatBox = ({ loggedInUser, onNewMessages }) => {
  const [members, setMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState('Everyone');
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  const API_URL = "http://localhost:5000/api";

  // Fetch members based on logged-in user role
  useEffect(() => {
    const fetchMembers = async () => {
      try {
        let url = `${API_URL}/members`;
        // if user is a team member, fetch only team members
        if (loggedInUser.accountType === 'team') {
          url += '?role=team';
        }
        const res = await axios.get(url);
        setMembers(res.data.filter(m => m.name !== loggedInUser.name));
      } catch (err) {
        console.error(err);
      }
    };
    fetchMembers();
  }, [loggedInUser]);

  // Fetch messages
  const fetchMessages = async () => {
    try {
      const res = await axios.get(`${API_URL}/messages/${loggedInUser.name}`);
      setMessages(res.data);

      const unread = res.data.filter(m => m.receiver === loggedInUser.name && !m.read);
      if (onNewMessages) onNewMessages(unread);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    try {
      await axios.post(`${API_URL}/messages`, {
        sender: loggedInUser.name,
        receiver: selectedMember,
        content: newMessage
      });
      setNewMessage('');
      fetchMessages();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="chat-box-container">
      <select value={selectedMember} onChange={(e) => setSelectedMember(e.target.value)}>
        <option value="Everyone">Everyone</option>
        {members.map(m => (
          <option key={m._id} value={m.name}>{m.name}</option>
        ))}
      </select>

      <div className="chat-messages">
        {messages
          .filter(m =>
            m.receiver === 'Everyone' ||
            m.sender === loggedInUser.name ||
            m.receiver === loggedInUser.name
          )
          .map((m, i) => (
            <div key={i} className={m.sender === loggedInUser.name ? 'message-out' : 'message-in'}>
              <b>{m.sender}:</b> {m.content}
            </div>
          ))
        }
      </div>

      <div className="chat-input">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
};
