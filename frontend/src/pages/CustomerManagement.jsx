import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar,
  DollarSign,
  Car,
  MessageSquare,
  Filter,
  Star,
  Send,
  X
} from 'lucide-react';
import { realCustomersData, customerMessages } from '../data/realData';
import { useAuth } from '../context/AuthContext';

const CustomerManagement = () => {
  const [customers, setCustomers] = useState(realCustomersData);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [newMessage, setNewMessage] = useState({ subject: '', message: '' });
  const [messages, setMessages] = useState(customerMessages);
  const { user } = useAuth();

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.phone.includes(searchTerm);
    
    const matchesFilter = filterStatus === 'all' || customer.status.toLowerCase() === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  const sendMessage = () => {
    if (!newMessage.subject.trim() || !newMessage.message.trim()) return;

    const message = {
      id: `MSG${Date.now()}`,
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      salesRepId: user.id,
      salesRepName: user.name,
      subject: newMessage.subject,
      message: newMessage.message,
      timestamp: new Date().toISOString(),
      status: 'Sent',
      priority: 'Medium',
      type: 'Sales Communication'
    };

    setMessages(prev => [message, ...prev]);
    setNewMessage({ subject: '', message: '' });
    setShowMessageModal(false);
    
    // Show success notification
    alert('Message sent successfully!');
  };

  const getCustomerMessages = (customerId) => {
    return messages.filter(msg => msg.customerId === customerId);
  };

  const CustomerCard = ({ customer }) => (
    <div 
      className={`customer-card ${selectedCustomer?.id === customer.id ? 'selected' : ''}`}
      onClick={() => setSelectedCustomer(customer)}
    >
      <div className="customer-header">
        <div className="customer-avatar">
          {customer.avatar}
        </div>
        <div className="customer-basic-info">
          <h3 className="customer-name">{customer.name}</h3>
          <p className="customer-email">{customer.email}</p>
          <span className={`status-badge ${customer.status.toLowerCase()}`}>
            {customer.status}
          </span>
        </div>
      </div>
      
      <div className="customer-stats">
        <div className="stat-item">
          <Car size={16} />
          <span>{customer.totalPurchases} purchases</span>
        </div>
        <div className="stat-item">
          <DollarSign size={16} />
          <span>${customer.totalSpent.toLocaleString()}</span>
        </div>
        <div className="stat-item">
          <Calendar size={16} />
          <span>Since {new Date(customer.registrationDate).getFullYear()}</span>
        </div>
      </div>
    </div>
  );

  const CustomerDetails = ({ customer }) => {
    const customerMsgs = getCustomerMessages(customer.id);
    
    return (
      <div className="customer-details">
        <div className="customer-details-header">
          <div className="customer-title">
            <h2>{customer.name}</h2>
            <div className="customer-actions">
              <button 
                className="action-btn primary"
                onClick={() => setShowMessageModal(true)}
              >
                <MessageSquare size={16} />
                Send Message
              </button>
              <button className="action-btn secondary">
                <Phone size={16} />
                Call
              </button>
              <button className="action-btn secondary">
                <Mail size={16} />
                Email
              </button>
            </div>
          </div>
        </div>

        <div className="customer-info-grid">
          {/* Contact Information */}
          <div className="info-section">
            <h3>Contact Information</h3>
            <div className="info-list">
              <div className="info-item">
                <Mail size={16} />
                <span>{customer.email}</span>
              </div>
              <div className="info-item">
                <Phone size={16} />
                <span>{customer.phone}</span>
              </div>
              <div className="info-item">
                <MapPin size={16} />
                <span>{customer.address}</span>
              </div>
              <div className="info-item">
                <Calendar size={16} />
                <span>Born: {new Date(customer.dateOfBirth).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Purchase History */}
          <div className="info-section">
            <h3>Purchase History</h3>
            <div className="purchase-history">
              {customer.purchaseHistory.map(purchase => (
                <div key={purchase.id} className="purchase-item">
                  <div className="purchase-info">
                    <h4>{purchase.carModel}</h4>
                    <p>{new Date(purchase.purchaseDate).toLocaleDateString()}</p>
                  </div>
                  <div className="purchase-details">
                    <span className="amount">${purchase.amount.toLocaleString()}</span>
                    <span className="method">{purchase.paymentMethod}</span>
                    <span className="rep">Rep: {purchase.salesRep}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Preferences */}
          <div className="info-section">
            <h3>Preferences & Notes</h3>
            <div className="preferences">
              <div className="pref-item">
                <strong>Preferred Brands:</strong>
                <div className="brand-tags">
                  {customer.preferredBrands.map(brand => (
                    <span key={brand} className="brand-tag">{brand}</span>
                  ))}
                </div>
              </div>
              <div className="pref-item">
                <strong>Credit Score:</strong>
                <span className={`credit-score ${customer.creditScore >= 700 ? 'excellent' : customer.creditScore >= 650 ? 'good' : 'fair'}`}>
                  {customer.creditScore}
                </span>
              </div>
              <div className="pref-item">
                <strong>Notes:</strong>
                <p>{customer.notes}</p>
              </div>
            </div>
          </div>

          {/* Recent Messages */}
          <div className="info-section">
            <h3>Recent Communications ({customerMsgs.length})</h3>
            <div className="messages-list">
              {customerMsgs.length === 0 ? (
                <p className="no-messages">No recent communications</p>
              ) : (
                customerMsgs.slice(0, 3).map(msg => (
                  <div key={msg.id} className="message-item">
                    <div className="message-header">
                      <h4>{msg.subject}</h4>
                      <span className={`message-status ${msg.status.toLowerCase().replace(' ', '-')}`}>
                        {msg.status}
                      </span>
                    </div>
                    <p className="message-preview">{msg.message.substring(0, 100)}...</p>
                    <div className="message-meta">
                      <span>{new Date(msg.timestamp).toLocaleDateString()}</span>
                      <span className={`priority ${msg.priority.toLowerCase()}`}>
                        {msg.priority} Priority
                      </span>
                    </div>
                  </div>
                ))
              )}
              {customerMsgs.length > 3 && (
                <button className="view-all-messages">
                  View All {customerMsgs.length} Messages
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="customer-management">
      <div className="page-header">
        <div>
          <h1>Customer Management</h1>
          <p>Manage customer relationships and communications</p>
        </div>
      </div>

      <div className="customer-controls">
        <div className="search-filter-bar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search customers by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Customers</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="customer-layout">
        <div className="customers-list">
          <div className="list-header">
            <h3>Customers ({filteredCustomers.length})</h3>
          </div>
          <div className="customers-grid">
            {filteredCustomers.map(customer => (
              <CustomerCard key={customer.id} customer={customer} />
            ))}
          </div>
        </div>

        <div className="customer-details-panel">
          {selectedCustomer ? (
            <CustomerDetails customer={selectedCustomer} />
          ) : (
            <div className="no-selection">
              <Users size={48} />
              <h3>Select a Customer</h3>
              <p>Choose a customer from the list to view their details and communication history</p>
            </div>
          )}
        </div>
      </div>

      {/* Message Modal */}
      {showMessageModal && (
        <div className="modal-overlay" onClick={() => setShowMessageModal(false)}>
          <div className="message-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Send Message to {selectedCustomer?.name}</h3>
              <button 
                className="close-btn"
                onClick={() => setShowMessageModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Subject</label>
                <input
                  type="text"
                  value={newMessage.subject}
                  onChange={(e) => setNewMessage(prev => ({ ...prev, subject: e.target.value }))}
                  placeholder="Enter message subject"
                />
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea
                  value={newMessage.message}
                  onChange={(e) => setNewMessage(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Type your message here..."
                  rows={6}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="cancel-btn"
                onClick={() => setShowMessageModal(false)}
              >
                Cancel
              </button>
              <button 
                className="send-btn"
                onClick={sendMessage}
                disabled={!newMessage.subject.trim() || !newMessage.message.trim()}
              >
                <Send size={16} />
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx={true}>{`
        .customer-management {
          padding: var(--space-lg);
          background: var(--bg-secondary);
          min-height: 100vh;
        }

        .page-header {
          margin-bottom: var(--space-xl);
        }

        .page-header h1 {
          font-size: 2rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0 0 var(--space-xs);
        }

        .page-header p {
          color: var(--text-secondary);
          margin: 0;
        }

        .customer-controls {
          margin-bottom: var(--space-lg);
        }

        .search-filter-bar {
          display: flex;
          gap: var(--space-md);
          align-items: center;
        }

        .search-box {
          position: relative;
          flex: 1;
          max-width: 400px;
        }

        .search-box svg {
          position: absolute;
          left: var(--space-md);
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
        }

        .search-box input {
          width: 100%;
          padding: var(--space-md) var(--space-md) var(--space-md) 40px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          background: var(--bg-primary);
          font-size: 14px;
        }

        .filter-select {
          padding: var(--space-md);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          background: var(--bg-primary);
        }

        .customer-layout {
          display: grid;
          grid-template-columns: 1fr 2fr;
          gap: var(--space-xl);
          height: calc(100vh - 200px);
        }

        .customers-list {
          background: var(--bg-primary);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-light);
          overflow: hidden;
        }

        .list-header {
          padding: var(--space-lg);
          border-bottom: 1px solid var(--border-light);
          background: var(--bg-secondary);
        }

        .list-header h3 {
          margin: 0;
          font-weight: 600;
          color: var(--text-primary);
        }

        .customers-grid {
          overflow-y: auto;
          max-height: calc(100vh - 280px);
        }

        .customer-card {
          padding: var(--space-lg);
          border-bottom: 1px solid var(--border-light);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .customer-card:hover {
          background: var(--bg-secondary);
        }

        .customer-card.selected {
          background: #eff6ff;
          border-left: 4px solid var(--brand-primary);
        }

        .customer-header {
          display: flex;
          gap: var(--space-md);
          margin-bottom: var(--space-md);
        }

        .customer-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: var(--bg-gradient);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
        }

        .customer-name {
          font-weight: 600;
          color: var(--text-primary);
          margin: 0 0 var(--space-xs);
        }

        .customer-email {
          color: var(--text-secondary);
          margin: 0 0 var(--space-sm);
          font-size: 0.875rem;
        }

        .status-badge {
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .status-badge.active {
          background: #f0fdf4;
          color: #16a34a;
        }

        .customer-stats {
          display: flex;
          gap: var(--space-md);
          flex-wrap: wrap;
        }

        .stat-item {
          display: flex;
          align-items: center;
          gap: var(--space-xs);
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .customer-details-panel {
          background: var(--bg-primary);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-light);
          overflow: hidden;
        }

        .no-selection {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: var(--text-muted);
          text-align: center;
        }

        .no-selection svg {
          margin-bottom: var(--space-md);
        }

        .customer-details {
          height: 100%;
          overflow-y: auto;
        }

        .customer-details-header {
          padding: var(--space-lg);
          border-bottom: 1px solid var(--border-light);
          background: var(--bg-secondary);
        }

        .customer-title {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .customer-title h2 {
          margin: 0;
          color: var(--text-primary);
        }

        .customer-actions {
          display: flex;
          gap: var(--space-sm);
        }

        .action-btn {
          padding: var(--space-sm) var(--space-md);
          border-radius: var(--radius-md);
          border: none;
          display: flex;
          align-items: center;
          gap: var(--space-xs);
          cursor: pointer;
          font-size: 0.875rem;
          transition: all 0.2s ease;
        }

        .action-btn.primary {
          background: var(--brand-primary);
          color: white;
        }

        .action-btn.secondary {
          background: var(--bg-primary);
          color: var(--text-secondary);
          border: 1px solid var(--border-light);
        }

        .customer-info-grid {
          padding: var(--space-lg);
          display: grid;
          gap: var(--space-xl);
        }

        .info-section h3 {
          margin: 0 0 var(--space-md);
          color: var(--text-primary);
          font-weight: 600;
        }

        .info-list {
          space-y: var(--space-md);
        }

        .info-item {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          margin-bottom: var(--space-md);
          color: var(--text-secondary);
        }

        .purchase-history, .messages-list {
          space-y: var(--space-md);
        }

        .purchase-item, .message-item {
          padding: var(--space-md);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          margin-bottom: var(--space-md);
        }

        .purchase-info h4, .message-header h4 {
          margin: 0 0 var(--space-xs);
          color: var(--text-primary);
        }

        .purchase-details {
          display: flex;
          gap: var(--space-md);
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .amount {
          font-weight: 600;
          color: var(--brand-primary);
        }

        .preferences {
          space-y: var(--space-md);
        }

        .pref-item {
          margin-bottom: var(--space-md);
        }

        .brand-tags {
          display: flex;
          gap: var(--space-xs);
          margin-top: var(--space-xs);
        }

        .brand-tag {
          padding: 2px 8px;
          background: var(--bg-secondary);
          border-radius: 12px;
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .credit-score {
          font-weight: 600;
          margin-left: var(--space-sm);
        }

        .credit-score.excellent {
          color: #16a34a;
        }

        .credit-score.good {
          color: #d97706;
        }

        .credit-score.fair {
          color: #dc2626;
        }

        .message-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-sm);
        }

        .message-status {
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .message-status.new {
          background: #fef3c7;
          color: #d97706;
        }

        .message-status.sent {
          background: #f0fdf4;
          color: #16a34a;
        }

        .message-preview {
          margin: var(--space-sm) 0;
          color: var(--text-secondary);
          font-size: 0.875rem;
        }

        .message-meta {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .priority.high {
          color: #dc2626;
        }

        .priority.medium {
          color: #d97706;
        }

        .priority.low {
          color: #16a34a;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .message-modal {
          background: var(--bg-primary);
          border-radius: var(--radius-lg);
          width: 90%;
          max-width: 500px;
          max-height: 80vh;
          overflow: hidden;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-lg);
          border-bottom: 1px solid var(--border-light);
        }

        .modal-header h3 {
          margin: 0;
          color: var(--text-primary);
        }

        .close-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--text-muted);
        }

        .modal-body {
          padding: var(--space-lg);
        }

        .form-group {
          margin-bottom: var(--space-lg);
        }

        .form-group label {
          display: block;
          margin-bottom: var(--space-sm);
          font-weight: 600;
          color: var(--text-primary);
        }

        .form-group input, .form-group textarea {
          width: 100%;
          padding: var(--space-md);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          font-size: 14px;
          box-sizing: border-box;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: var(--space-md);
          padding: var(--space-lg);
          border-top: 1px solid var(--border-light);
        }

        .cancel-btn, .send-btn {
          padding: var(--space-md) var(--space-lg);
          border-radius: var(--radius-md);
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: var(--space-xs);
        }

        .cancel-btn {
          background: var(--bg-secondary);
          border: 1px solid var(--border-light);
          color: var(--text-secondary);
        }

        .send-btn {
          background: var(--brand-primary);
          border: none;
          color: white;
        }

        .send-btn:disabled {
          background: var(--text-muted);
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .customer-layout {
            grid-template-columns: 1fr;
            height: auto;
          }

          .customers-list {
            max-height: 50vh;
          }

          .customer-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default CustomerManagement;
