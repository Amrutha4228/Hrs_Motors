import React, { useState, useEffect } from 'react';
import { 
  User, 
  Car, 
  Clock, 
  MessageSquare,
  Phone,
  Mail,
  CheckCircle,
  AlertCircle,
  Star,
  Calendar,
  Send,
  Eye,
  Filter,
  Search,
  Bell
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { requestAPI } from '../services/requestAPI';

const SalesRequestManagement = () => {
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [responseMessage, setResponseMessage] = useState('');
  const [isResponding, setIsResponding] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadSalesRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [requests, activeFilter, searchTerm]);

  const loadSalesRequests = async () => {
    try {
      const response = await requestAPI.getSalesRequests();
      setRequests(response);
    } catch (error) {
      console.error('Error loading sales requests:', error);
      // Fallback to demo data if API fails
      setRequests([]);
    }
  };

  const filterRequests = () => {
    let filtered = requests;

    // Filter by status
    if (activeFilter !== 'all') {
      filtered = filtered.filter(req => req.status === activeFilter);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(req => 
        req.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.carModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.message.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredRequests(filtered);
  };

  const handleRespond = async (requestId) => {
    if (!responseMessage.trim()) return;
    
    setIsResponding(true);
    
    try {
      // Send real response to backend
      const response = await requestAPI.respondToRequest(requestId, responseMessage);
      
      // Update local state
      setRequests(prev => prev.map(req => 
        req._id === requestId ? response.request : req
      ));

      setSelectedRequest(null);
      setResponseMessage('');
      
      alert('Response sent successfully!');
    } catch (error) {
      console.error('Error sending response:', error);
      alert(`Failed to send response: ${error.message}. Please try again.`);
    } finally {
      setIsResponding(false);
    }
  };

  const handleStatusUpdate = async (requestId, newStatus) => {
    try {
      const response = await requestAPI.updateStatus(requestId, newStatus);
      
      setRequests(prev => prev.map(req => 
        req._id === requestId ? response.request : req
      ));
    } catch (error) {
      console.error('Error updating status:', error);
      alert(`Failed to update status: ${error.message}`);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="status-icon pending" size={16} />;
      case 'in-progress':
        return <AlertCircle className="status-icon in-progress" size={16} />;
      case 'responded':
        return <CheckCircle className="status-icon responded" size={16} />;
      default:
        return <Clock className="status-icon" size={16} />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#dc2626';
      case 'medium':
        return '#f59e0b';
      case 'low':
        return '#059669';
      default:
        return '#6b7280';
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  };

  const getRequestTypeIcon = (type) => {
    switch (type) {
      case 'test-drive':
        return <Car size={16} />;
      case 'pricing':
        return <Star size={16} />;
      case 'information':
        return <MessageSquare size={16} />;
      case 'availability':
        return <Eye size={16} />;
      default:
        return <MessageSquare size={16} />;
    }
  };

  return (
    <div className="sales-request-management">
      <div className="page-header">
        <h1>Customer Requests</h1>
        <p>Manage and respond to customer inquiries</p>
      </div>

      {/* Filters and Search */}
      <div className="controls-section">
        <div className="filters">
          <button 
            className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
            onClick={() => setActiveFilter('all')}
          >
            All Requests ({requests.length})
          </button>
          <button 
            className={`filter-btn ${activeFilter === 'pending' ? 'active' : ''}`}
            onClick={() => setActiveFilter('pending')}
          >
            <Clock size={16} />
            Pending ({requests.filter(r => r.status === 'pending').length})
          </button>
          <button 
            className={`filter-btn ${activeFilter === 'in-progress' ? 'active' : ''}`}
            onClick={() => setActiveFilter('in-progress')}
          >
            <AlertCircle size={16} />
            In Progress ({requests.filter(r => r.status === 'in-progress').length})
          </button>
          <button 
            className={`filter-btn ${activeFilter === 'responded' ? 'active' : ''}`}
            onClick={() => setActiveFilter('responded')}
          >
            <CheckCircle size={16} />
            Responded ({requests.filter(r => r.status === 'responded').length})
          </button>
        </div>

        <div className="search-box">
          <Search size={20} />
          <input 
            type="text"
            placeholder="Search customers, cars, or messages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Requests List */}
      <div className="requests-list">
        {filteredRequests.length === 0 ? (
          <div className="empty-state">
            <Bell size={48} />
            <h3>No Requests Found</h3>
            <p>No customer requests match your current filters</p>
          </div>
        ) : (
          filteredRequests.map(request => (
            <div key={request.id} className="request-card">
              <div className="request-header">
                <div className="customer-info">
                  <div className="customer-avatar">
                    {request.customerName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="customer-details">
                    <h3>{request.customerName}</h3>
                    <div className="customer-meta">
                      <span>{request.customerEmail}</span>
                      <span>{request.customerPhone}</span>
                    </div>
                    <div className="customer-history">
                      {request.customerHistory.previousPurchases > 0 ? (
                        <span className="vip-customer">
                          <Star size={12} />
                          VIP Customer (${request.customerHistory.totalSpent.toLocaleString()} spent)
                        </span>
                      ) : (
                        <span className="new-customer">New Customer</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="request-status-info">
                  <div className="status-badge">
                    {getStatusIcon(request.status)}
                    <span>{request.status.replace('-', ' ')}</span>
                  </div>
                  <span 
                    className="priority-badge"
                    style={{ backgroundColor: getPriorityColor(request.priority) }}
                  >
                    {request.priority} priority
                  </span>
                  <span className="time-ago">{formatTimeAgo(request.createdAt)}</span>
                </div>
              </div>

              <div className="request-body">
                <div className="car-request-info">
                  <div className="car-details">
                    <Car size={20} />
                    <span className="car-model">{request.carModel}</span>
                    <span className="request-type">
                      {getRequestTypeIcon(request.requestType)}
                      {request.requestType.replace('-', ' ')}
                    </span>
                  </div>
                </div>

                <div className="customer-message">
                  <h4>Customer's Request:</h4>
                  <p>{request.message}</p>
                </div>

                {request.response && (
                  <div className="previous-response">
                    <h4>Your Response:</h4>
                    <p>{request.response.message}</p>
                    <span className="response-time">
                      Responded {formatTimeAgo(request.response.respondedAt)}
                    </span>
                  </div>
                )}
              </div>

              <div className="request-actions">
                <div className="status-actions">
                  {request.status === 'pending' && (
                    <button 
                      className="btn-action secondary"
                      onClick={() => handleStatusUpdate(request.id, 'in-progress')}
                    >
                      Mark In Progress
                    </button>
                  )}
                </div>

                <div className="communication-actions">
                  <button className="btn-action secondary">
                    <Phone size={16} />
                    Call
                  </button>
                  <button className="btn-action secondary">
                    <Mail size={16} />
                    Email
                  </button>
                  <button 
                    className="btn-action primary"
                    onClick={() => setSelectedRequest(request)}
                  >
                    <MessageSquare size={16} />
                    {request.response ? 'Follow Up' : 'Respond'}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Response Modal */}
      {selectedRequest && (
        <div className="modal-overlay" onClick={() => setSelectedRequest(null)}>
          <div className="response-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Respond to {selectedRequest.customerName}</h3>
              <button 
                className="close-btn"
                onClick={() => setSelectedRequest(null)}
              >
                ×
              </button>
            </div>

            <div className="modal-content">
              <div className="request-summary">
                <p><strong>Car:</strong> {selectedRequest.carModel}</p>
                <p><strong>Request:</strong> {selectedRequest.message}</p>
              </div>

              <div className="response-form">
                <label htmlFor="response">Your Response:</label>
                <textarea 
                  id="response"
                  rows="6"
                  placeholder="Type your response to the customer..."
                  value={responseMessage}
                  onChange={(e) => setResponseMessage(e.target.value)}
                />
              </div>
            </div>

            <div className="modal-actions">
              <button 
                className="btn-action secondary"
                onClick={() => setSelectedRequest(null)}
              >
                Cancel
              </button>
              <button 
                className="btn-action primary"
                onClick={() => handleRespond(selectedRequest.id)}
                disabled={!responseMessage.trim() || isResponding}
              >
                {isResponding ? (
                  <>
                    <div className="loading-spinner"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Send Response
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx={true}>{`
        .sales-request-management {
          padding: var(--space-lg);
          max-width: 1400px;
          margin: 0 auto;
        }

        .page-header {
          text-align: center;
          margin-bottom: var(--space-xl);
        }

        .page-header h1 {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0 0 var(--space-sm);
        }

        .page-header p {
          font-size: 1.125rem;
          color: var(--text-secondary);
          margin: 0;
        }

        .controls-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: var(--space-lg);
          margin-bottom: var(--space-xl);
          flex-wrap: wrap;
        }

        .filters {
          display: flex;
          gap: var(--space-sm);
          flex-wrap: wrap;
        }

        .filter-btn {
          padding: var(--space-sm) var(--space-md);
          border: 1px solid var(--border-light);
          background: var(--bg-primary);
          color: var(--text-secondary);
          border-radius: var(--radius-md);
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: var(--space-xs);
        }

        .filter-btn:hover {
          border-color: var(--brand-primary);
          color: var(--brand-primary);
        }

        .filter-btn.active {
          background: var(--brand-primary);
          color: white;
          border-color: var(--brand-primary);
        }

        .search-box {
          position: relative;
          display: flex;
          align-items: center;
          min-width: 300px;
        }

        .search-box svg {
          position: absolute;
          left: var(--space-md);
          color: var(--text-muted);
        }

        .search-box input {
          width: 100%;
          padding: var(--space-md) var(--space-md) var(--space-md) 45px;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          font-size: 1rem;
        }

        .search-box input:focus {
          outline: none;
          border-color: var(--brand-primary);
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .requests-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-lg);
        }

        .request-card {
          background: var(--bg-primary);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-lg);
          padding: var(--space-lg);
          transition: all 0.2s ease;
        }

        .request-card:hover {
          box-shadow: var(--shadow-md);
          border-color: var(--brand-primary);
        }

        .request-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-lg);
        }

        .customer-info {
          display: flex;
          align-items: center;
          gap: var(--space-md);
        }

        .customer-avatar {
          width: 50px;
          height: 50px;
          background: var(--brand-primary);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 1.125rem;
        }

        .customer-details h3 {
          margin: 0 0 var(--space-xs);
          color: var(--text-primary);
          font-size: 1.25rem;
        }

        .customer-meta {
          display: flex;
          flex-direction: column;
          gap: var(--space-xs);
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .customer-history {
          margin-top: var(--space-xs);
        }

        .vip-customer {
          color: #f59e0b;
          font-weight: 600;
          font-size: 0.75rem;
          display: flex;
          align-items: center;
          gap: var(--space-xs);
        }

        .new-customer {
          color: var(--text-muted);
          font-size: 0.75rem;
          font-weight: 600;
        }

        .request-status-info {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: var(--space-xs);
        }

        .status-badge {
          display: flex;
          align-items: center;
          gap: var(--space-xs);
          font-weight: 600;
          text-transform: capitalize;
        }

        .status-icon.pending {
          color: var(--status-not-interested);
        }

        .status-icon.in-progress {
          color: var(--status-contacted);
        }

        .status-icon.responded {
          color: var(--status-qualified);
        }

        .priority-badge {
          color: white;
          padding: var(--space-xs) var(--space-sm);
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .time-ago {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .car-request-info {
          margin-bottom: var(--space-md);
        }

        .car-details {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          padding: var(--space-md);
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
        }

        .car-model {
          font-weight: 600;
          color: var(--text-primary);
        }

        .request-type {
          display: flex;
          align-items: center;
          gap: var(--space-xs);
          color: var(--text-secondary);
          font-size: 0.875rem;
          text-transform: capitalize;
          margin-left: auto;
        }

        .customer-message h4 {
          margin: 0 0 var(--space-sm);
          color: var(--text-primary);
        }

        .customer-message p {
          margin: 0;
          color: var(--text-secondary);
          line-height: 1.6;
        }

        .previous-response {
          margin-top: var(--space-md);
          padding: var(--space-md);
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
          border-left: 4px solid var(--status-qualified);
        }

        .previous-response h4 {
          margin: 0 0 var(--space-sm);
          color: var(--text-primary);
        }

        .previous-response p {
          margin: 0 0 var(--space-sm);
          color: var(--text-secondary);
          line-height: 1.6;
        }

        .response-time {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .request-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: var(--space-lg);
          padding-top: var(--space-lg);
          border-top: 1px solid var(--border-light);
        }

        .status-actions {
          display: flex;
          gap: var(--space-sm);
        }

        .communication-actions {
          display: flex;
          gap: var(--space-sm);
        }

        .btn-action {
          padding: var(--space-sm) var(--space-md);
          border-radius: var(--radius-md);
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: var(--space-xs);
          border: none;
        }

        .btn-action.primary {
          background: var(--brand-primary);
          color: white;
        }

        .btn-action.primary:hover {
          background: var(--brand-primary-dark);
        }

        .btn-action.secondary {
          background: var(--bg-secondary);
          color: var(--text-secondary);
          border: 1px solid var(--border-light);
        }

        .btn-action.secondary:hover {
          background: var(--brand-primary);
          color: white;
          border-color: var(--brand-primary);
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: var(--space-lg);
        }

        .response-modal {
          background: var(--bg-primary);
          border-radius: var(--radius-lg);
          width: 100%;
          max-width: 600px;
          max-height: 80vh;
          overflow-y: auto;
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
          font-size: 1.5rem;
          cursor: pointer;
          color: var(--text-muted);
        }

        .modal-content {
          padding: var(--space-lg);
        }

        .request-summary {
          margin-bottom: var(--space-lg);
          padding: var(--space-md);
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
        }

        .request-summary p {
          margin: var(--space-xs) 0;
          color: var(--text-secondary);
        }

        .response-form label {
          display: block;
          margin-bottom: var(--space-sm);
          font-weight: 600;
          color: var(--text-primary);
        }

        .response-form textarea {
          width: 100%;
          padding: var(--space-md);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          font-size: 1rem;
          font-family: inherit;
          resize: vertical;
        }

        .response-form textarea:focus {
          outline: none;
          border-color: var(--brand-primary);
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .modal-actions {
          display: flex;
          gap: var(--space-md);
          padding: var(--space-lg);
          border-top: 1px solid var(--border-light);
          justify-content: flex-end;
        }

        .loading-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid transparent;
          border-top: 2px solid currentColor;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .empty-state {
          text-align: center;
          padding: var(--space-xl);
          color: var(--text-muted);
        }

        .empty-state h3 {
          margin: var(--space-lg) 0 var(--space-md);
          color: var(--text-primary);
        }

        @media (max-width: 768px) {
          .controls-section {
            flex-direction: column;
          }

          .search-box {
            min-width: 100%;
          }

          .request-header {
            flex-direction: column;
            gap: var(--space-md);
          }

          .request-actions {
            flex-direction: column;
            gap: var(--space-md);
          }

          .communication-actions,
          .status-actions {
            width: 100%;
            justify-content: stretch;
          }

          .btn-action {
            flex: 1;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

export default SalesRequestManagement;
