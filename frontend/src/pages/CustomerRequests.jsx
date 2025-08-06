import React, { useState, useEffect } from 'react';
import { 
  Send, 
  Car, 
  User, 
  Clock, 
  MessageSquare,
  Phone,
  CheckCircle,
  AlertCircle,
  Heart,
  Star,
  Calendar,
  DollarSign
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { requestAPI } from '../services/requestAPI';

const CustomerRequests = () => {
  const [requests, setRequests] = useState([]);
  const [newRequest, setNewRequest] = useState({
    carId: '',
    message: '',
    requestType: 'information',
    urgency: 'medium'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    // Load customer's real requests from backend
    loadCustomerRequests();
  }, []);

  const loadCustomerRequests = async () => {
    try {
      const response = await requestAPI.getMyRequests();
      setRequests(response);
    } catch (error) {
      console.error('Error loading requests:', error);
      // Fallback to demo data if API fails
      setRequests([]);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Send real request to backend
      const requestData = {
        carModel: newRequest.carId,
        carBrand: newRequest.carId?.split(' ')[0] || 'Unknown',
        carId: newRequest.carId,
        requestType: newRequest.requestType,
        message: newRequest.message,
        priority: newRequest.urgency
      };

      const response = await requestAPI.createRequest(requestData);
      
      // Add to local state for immediate UI update
      setRequests(prev => [response.request, ...prev]);
      
      setNewRequest({
        carId: '',
        message: '',
        requestType: 'information',
        urgency: 'medium'
      });

      alert('Your request has been sent to our sales team! You will receive a response within 24 hours.');
    } catch (error) {
      console.error('Error submitting request:', error);
      alert(`Failed to send request: ${error.message}. Please try again.`);
    } finally {
      setIsSubmitting(false);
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

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Pending Review';
      case 'in-progress':
        return 'In Progress';
      case 'responded':
        return 'Responded';
      default:
        return 'Unknown';
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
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

  return (
    <div className="customer-requests">
      <div className="page-header">
        <h1>My Car Requests</h1>
        <p>Send requests to our sales team and track responses</p>
      </div>

      {/* New Request Form */}
      <div className="request-form-section">
        <div className="card">
          <div className="card-header">
            <h2>Send New Request</h2>
            <p>Get personalized assistance from our sales representatives</p>
          </div>
          
          <form onSubmit={handleSubmitRequest} className="request-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="requestType">Request Type</label>
                <select 
                  id="requestType"
                  value={newRequest.requestType}
                  onChange={(e) => setNewRequest(prev => ({ ...prev, requestType: e.target.value }))}
                  required
                >
                  <option value="information">General Information</option>
                  <option value="pricing">Pricing & Financing</option>
                  <option value="test-drive">Schedule Test Drive</option>
                  <option value="trade-in">Trade-in Valuation</option>
                  <option value="availability">Check Availability</option>
                  <option value="customization">Customization Options</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="urgency">Priority Level</label>
                <select 
                  id="urgency"
                  value={newRequest.urgency}
                  onChange={(e) => setNewRequest(prev => ({ ...prev, urgency: e.target.value }))}
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="carModel">Car Model (Optional)</label>
              <input 
                type="text"
                id="carModel"
                placeholder="e.g., Tesla Model S, BMW X5, etc."
                value={newRequest.carId}
                onChange={(e) => setNewRequest(prev => ({ ...prev, carId: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Your Message</label>
              <textarea 
                id="message"
                rows="4"
                placeholder="Please describe what you need help with..."
                value={newRequest.message}
                onChange={(e) => setNewRequest(prev => ({ ...prev, message: e.target.value }))}
                required
              />
            </div>

            <button 
              type="submit" 
              className="btn-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className="loading-spinner"></div>
                  Sending...
                </>
              ) : (
                <>
                  <Send size={16} />
                  Send Request
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Requests History */}
      <div className="requests-history">
        <div className="section-header">
          <h2>Request History</h2>
          <span className="request-count">{requests.length} requests</span>
        </div>

        <div className="requests-list">
          {requests.length === 0 ? (
            <div className="empty-state">
              <MessageSquare size={48} />
              <h3>No Requests Yet</h3>
              <p>Send your first request to get personalized assistance from our sales team</p>
            </div>
          ) : (
            requests.map(request => (
              <div key={request.id} className="request-card">
                <div className="request-header">
                  <div className="request-info">
                    <div className="car-info">
                      <Car size={20} />
                      <span className="car-model">
                        {request.carModel || request.carId || 'General Inquiry'}
                      </span>
                    </div>
                    <div className="request-meta">
                      <span 
                        className="urgency-badge"
                        style={{ backgroundColor: getUrgencyColor(request.urgency) }}
                      >
                        {request.urgency} priority
                      </span>
                      <span className="request-type">{request.requestType}</span>
                    </div>
                  </div>
                  
                  <div className="request-status">
                    {getStatusIcon(request.status)}
                    <span className={`status-text ${request.status}`}>
                      {getStatusText(request.status)}
                    </span>
                  </div>
                </div>

                <div className="request-content">
                  <div className="original-message">
                    <h4>Your Request:</h4>
                    <p>{request.message}</p>
                  </div>

                  {request.response && (
                    <div className="sales-response">
                      <div className="response-header">
                        <User size={16} />
                        <span>Response from {request.assignedSalesRep}</span>
                        <span className="response-time">
                          {formatTimeAgo(request.response.respondedAt)}
                        </span>
                      </div>
                      <p>{request.response.message}</p>
                    </div>
                  )}
                </div>

                <div className="request-footer">
                  <div className="request-details">
                    <span>Assigned to: {request.assignedSalesRep}</span>
                    <span>Created: {formatTimeAgo(request.createdAt)}</span>
                  </div>
                  
                  <div className="request-actions">
                    {request.status === 'responded' && (
                      <button className="btn-secondary">
                        <Phone size={14} />
                        Call Back
                      </button>
                    )}
                    <button className="btn-secondary">
                      <MessageSquare size={14} />
                      Follow Up
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <style jsx={true}>{`
        .customer-requests {
          padding: var(--space-lg);
          max-width: 1200px;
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

        .request-form-section {
          margin-bottom: var(--space-xl);
        }

        .card {
          background: var(--bg-primary);
          border-radius: var(--radius-lg);
          padding: var(--space-xl);
          box-shadow: var(--shadow-sm);
          border: 1px solid var(--border-light);
        }

        .card-header {
          margin-bottom: var(--space-lg);
        }

        .card-header h2 {
          font-size: 1.5rem;
          font-weight: 600;
          color: var(--text-primary);
          margin: 0 0 var(--space-sm);
        }

        .card-header p {
          color: var(--text-secondary);
          margin: 0;
        }

        .request-form {
          display: flex;
          flex-direction: column;
          gap: var(--space-lg);
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-lg);
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: var(--space-sm);
        }

        .form-group label {
          font-weight: 600;
          color: var(--text-primary);
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          padding: var(--space-md);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          font-size: 1rem;
          transition: border-color 0.2s ease;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: var(--brand-primary);
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .btn-submit {
          background: var(--brand-primary);
          color: white;
          padding: var(--space-md) var(--space-xl);
          border: none;
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: 1.125rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-sm);
          cursor: pointer;
          transition: all 0.2s ease;
          align-self: flex-start;
        }

        .btn-submit:hover:not(:disabled) {
          background: var(--brand-primary-dark);
          transform: translateY(-1px);
        }

        .btn-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-lg);
        }

        .section-header h2 {
          font-size: 1.875rem;
          font-weight: 600;
          color: var(--text-primary);
          margin: 0;
        }

        .request-count {
          background: var(--bg-secondary);
          color: var(--text-secondary);
          padding: var(--space-xs) var(--space-sm);
          border-radius: var(--radius-sm);
          font-size: 0.875rem;
          font-weight: 600;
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
          margin-bottom: var(--space-md);
        }

        .car-info {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          margin-bottom: var(--space-sm);
        }

        .car-model {
          font-weight: 600;
          color: var(--text-primary);
          font-size: 1.125rem;
        }

        .request-meta {
          display: flex;
          gap: var(--space-sm);
          align-items: center;
        }

        .urgency-badge {
          color: white;
          padding: var(--space-xs) var(--space-sm);
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .request-type {
          background: var(--bg-secondary);
          color: var(--text-secondary);
          padding: var(--space-xs) var(--space-sm);
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: capitalize;
        }

        .request-status {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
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

        .status-text {
          font-weight: 600;
          text-transform: capitalize;
        }

        .status-text.pending {
          color: var(--status-not-interested);
        }

        .status-text.in-progress {
          color: var(--status-contacted);
        }

        .status-text.responded {
          color: var(--status-qualified);
        }

        .request-content {
          margin-bottom: var(--space-lg);
        }

        .original-message h4 {
          margin: 0 0 var(--space-sm);
          color: var(--text-primary);
          font-size: 1rem;
        }

        .original-message p {
          margin: 0;
          color: var(--text-secondary);
          line-height: 1.6;
        }

        .sales-response {
          margin-top: var(--space-lg);
          padding: var(--space-md);
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
          border-left: 4px solid var(--status-qualified);
        }

        .response-header {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          margin-bottom: var(--space-sm);
          font-weight: 600;
          color: var(--text-primary);
          font-size: 0.875rem;
        }

        .response-time {
          margin-left: auto;
          color: var(--text-muted);
          font-weight: normal;
        }

        .sales-response p {
          margin: 0;
          color: var(--text-secondary);
          line-height: 1.6;
        }

        .request-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: var(--space-md);
          border-top: 1px solid var(--border-light);
        }

        .request-details {
          display: flex;
          flex-direction: column;
          gap: var(--space-xs);
          font-size: 0.875rem;
          color: var(--text-muted);
        }

        .request-actions {
          display: flex;
          gap: var(--space-sm);
        }

        .btn-secondary {
          background: var(--bg-secondary);
          color: var(--text-secondary);
          border: 1px solid var(--border-light);
          padding: var(--space-sm) var(--space-md);
          border-radius: var(--radius-md);
          font-size: 0.875rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: var(--space-xs);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-secondary:hover {
          background: var(--brand-primary);
          color: white;
          border-color: var(--brand-primary);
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

        @media (max-width: 768px) {
          .form-row {
            grid-template-columns: 1fr;
          }

          .request-header {
            flex-direction: column;
            gap: var(--space-md);
          }

          .request-footer {
            flex-direction: column;
            gap: var(--space-md);
            align-items: flex-start;
          }

          .request-actions {
            width: 100%;
            justify-content: stretch;
          }

          .btn-secondary {
            flex: 1;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

export default CustomerRequests;
