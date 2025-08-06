import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  ArrowLeft, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  User,
  Edit,
  MessageCircle,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Star,
  Target,
  DollarSign,
  Car,
  Users,
  Activity,
  Save,
  X
} from 'lucide-react'
import { mockLeads, mockActivities } from '../data/mockData'

const LeadDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [lead, setLead] = useState(null)
  const [activities, setActivities] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [statusNote, setStatusNote] = useState('')

  useEffect(() => {
    // Simulate loading state for professional UX
    setIsLoading(true)
    
    setTimeout(() => {
      const foundLead = mockLeads.find(l => l.id === parseInt(id))
      setLead(foundLead)
      
      // Get activities for this lead
      const leadActivities = mockActivities.filter(activity => activity.leadId === parseInt(id))
      setActivities(leadActivities)
      
      setIsLoading(false)
    }, 600)
  }, [id])

  const handleStatusUpdate = () => {
    if (!newStatus) return
    
    // Update lead status
    setLead(prev => ({
      ...prev,
      status: newStatus,
      lastActivity: new Date().toLocaleDateString()
    }))
    
    // Add new activity
    const newActivity = {
      id: activities.length + 1,
      leadId: parseInt(id),
      type: 'status_change',
      description: `Status changed to ${newStatus.replace('-', ' ')}`,
      note: statusNote,
      timestamp: new Date().toISOString(),
      user: 'Current User'
    }
    
    setActivities(prev => [newActivity, ...prev])
    setShowStatusModal(false)
    setNewStatus('')
    setStatusNote('')
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'new': return 'var(--status-new)'
      case 'contacted': return 'var(--status-contacted)'
      case 'qualified': return 'var(--status-qualified)'
      case 'not-interested': return 'var(--status-not-interested)'
      default: return 'var(--text-secondary)'
    }
  }

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return <Star size={16} fill="var(--status-qualified)" color="var(--status-qualified)" />
      case 'medium': return <Target size={16} color="var(--status-contacted)" />
      case 'low': return <Clock size={16} color="var(--text-secondary)" />
      default: return null
    }
  }

  const getActivityIcon = (type) => {
    switch (type) {
      case 'call': return <Phone size={16} style={{ color: 'var(--brand-primary)' }} />
      case 'email': return <Mail size={16} style={{ color: 'var(--status-contacted)' }} />
      case 'meeting': return <Users size={16} style={{ color: 'var(--status-qualified)' }} />
      case 'note': return <FileText size={16} style={{ color: 'var(--text-secondary)' }} />
      case 'status_change': return <Activity size={16} style={{ color: 'var(--brand-primary)' }} />
      default: return <Clock size={16} style={{ color: 'var(--text-secondary)' }} />
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (isLoading) {
    return (
      <div className="fade-in" style={{ padding: 'var(--space-xl)' }}>
        <div className="loading-skeleton" style={{ height: '200px', borderRadius: 'var(--radius-lg)', marginBottom: 'var(--space-xl)' }}></div>
        <div className="loading-skeleton" style={{ height: '400px', borderRadius: 'var(--radius-lg)' }}></div>
      </div>
    )
  }

  if (!lead) {
    return (
      <div className="fade-in" style={{ textAlign: 'center', padding: 'var(--space-xxl)' }}>
        <XCircle size={64} style={{ color: 'var(--status-not-interested)', marginBottom: 'var(--space-lg)' }} />
        <h2>Lead Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
          The lead you're looking for doesn't exist or has been removed.
        </p>
        <button className="btn btn-primary" onClick={() => navigate('/leads')}>
          <ArrowLeft size={16} />
          Back to Leads
        </button>
      </div>
    )
  }

  return (
    <div className="fade-in">
      {/* Enhanced Header */}
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-lg)' }}>
          <button 
            className="btn btn-icon"
            onClick={() => navigate('/leads')}
          >
            <ArrowLeft size={20} />
          </button>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-sm)' }}>
              <div style={{
                width: '60px',
                height: '60px',
                background: 'var(--bg-gradient)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '1.25rem',
                fontWeight: '700'
              }}>
                {lead.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h1 style={{ margin: 0 }}>{lead.name}</h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginTop: 'var(--space-xs)' }}>
                  <span className={`status-badge ${lead.status}`}>
                    {lead.status.replace('-', ' ')}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                    {getPriorityIcon(lead.priority)}
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      {lead.priority} priority
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-lg)', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                <User size={14} />
                ID: {lead.id}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                <Calendar size={14} />
                Created: {lead.createdDate}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                <Clock size={14} />
                Last Activity: {lead.lastActivity}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
            <button 
              className="btn btn-secondary"
              onClick={() => setShowStatusModal(true)}
            >
              <Edit size={16} />
              Update Status
            </button>
            <button className="btn btn-primary">
              <MessageCircle size={16} />
              Contact Lead
            </button>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-xl)' }}>
        {/* Main Content */}
        <div>
          {/* Lead Information Card */}
          <div className="card hover-lift fade-in" style={{ marginBottom: 'var(--space-xl)', animationDelay: '0.1s' }}>
            <div className="card-header">
              <h3 className="card-title">
                <User size={20} />
                Lead Information
              </h3>
            </div>
            <div className="card-content">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--space-lg)' }}>
                {/* Contact Information */}
                <div>
                  <h4 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-md)' }}>Contact Details</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                      <Mail size={16} style={{ color: 'var(--brand-primary)' }} />
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Email</div>
                        <div style={{ color: 'var(--text-primary)' }}>{lead.email}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                      <Phone size={16} style={{ color: 'var(--status-qualified)' }} />
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Phone</div>
                        <div style={{ color: 'var(--text-primary)' }}>{lead.phone}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                      <MapPin size={16} style={{ color: 'var(--status-contacted)' }} />
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Location</div>
                        <div style={{ color: 'var(--text-primary)' }}>{lead.location || 'Not specified'}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Lead Details */}
                <div>
                  <h4 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-md)' }}>Lead Details</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                      <Car size={16} style={{ color: 'var(--brand-primary)' }} />
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Vehicle Interest</div>
                        <div style={{ color: 'var(--text-primary)' }}>{lead.interest}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                      <DollarSign size={16} style={{ color: 'var(--status-qualified)' }} />
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Budget Range</div>
                        <div style={{ color: 'var(--text-primary)' }}>{lead.budget || 'Not specified'}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                      <Target size={16} style={{ color: 'var(--status-contacted)' }} />
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Lead Source</div>
                        <div style={{ color: 'var(--text-primary)' }}>{lead.source}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes Section */}
              {lead.notes && (
                <div style={{ marginTop: 'var(--space-lg)', padding: 'var(--space-lg)', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
                  <h4 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-sm)', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                    <FileText size={16} />
                    Notes
                  </h4>
                  <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{lead.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Activity Timeline */}
          <div className="card hover-lift fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="card-header">
              <h3 className="card-title">
                <Activity size={20} />
                Activity Timeline ({activities.length})
              </h3>
              <button className="btn btn-secondary btn-small">
                <MessageCircle size={16} />
                Add Note
              </button>
            </div>
            <div className="card-content">
              {activities.length > 0 ? (
                <div style={{ position: 'relative' }}>
                  {/* Timeline line */}
                  <div style={{
                    position: 'absolute',
                    left: '20px',
                    top: '0',
                    bottom: '0',
                    width: '2px',
                    background: 'var(--border-light)'
                  }}></div>
                  
                  {activities.map((activity, index) => (
                    <div key={activity.id} className="slide-in" style={{ 
                      position: 'relative',
                      paddingLeft: '60px',
                      paddingBottom: index < activities.length - 1 ? 'var(--space-lg)' : 0,
                      animationDelay: `${0.05 * index}s`
                    }}>
                      {/* Timeline dot */}
                      <div style={{
                        position: 'absolute',
                        left: '12px',
                        top: '8px',
                        width: '16px',
                        height: '16px',
                        background: 'var(--bg-primary)',
                        border: '2px solid var(--brand-primary)',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {getActivityIcon(activity.type)}
                      </div>
                      
                      <div style={{
                        background: 'var(--bg-secondary)',
                        padding: 'var(--space-md)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-light)'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 'var(--space-sm)' }}>
                          <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                            {activity.description}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {formatDate(activity.timestamp)}
                          </div>
                        </div>
                        {activity.note && (
                          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.875rem' }}>
                            {activity.note}
                          </p>
                        )}
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 'var(--space-xs)' }}>
                          by {activity.user}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: 'var(--space-xxl)' }}>
                  <Activity size={48} style={{ color: 'var(--text-secondary)', opacity: 0.5, marginBottom: 'var(--space-md)' }} />
                  <p style={{ color: 'var(--text-secondary)' }}>No activities recorded yet</p>
                  <button className="btn btn-primary">
                    <MessageCircle size={16} />
                    Add First Activity
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div>
          {/* Quick Actions */}
          <div className="card hover-lift fade-in" style={{ marginBottom: 'var(--space-xl)', animationDelay: '0.3s' }}>
            <div className="card-header">
              <h3 className="card-title">Quick Actions</h3>
            </div>
            <div className="card-content">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
                  <Phone size={16} />
                  Call Lead
                </button>
                <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
                  <Mail size={16} />
                  Send Email
                </button>
                <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
                  <Calendar size={16} />
                  Schedule Meeting
                </button>
                <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
                  <FileText size={16} />
                  Add Note
                </button>
              </div>
            </div>
          </div>

          {/* Lead Assignment */}
          <div className="card hover-lift fade-in" style={{ animationDelay: '0.4s' }}>
            <div className="card-header">
              <h3 className="card-title">Assignment</h3>
            </div>
            <div className="card-content">
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
                <User size={16} style={{ color: 'var(--brand-primary)' }} />
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Assigned To</div>
                  <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{lead.assignedTo}</div>
                </div>
              </div>
              <button className="btn btn-secondary btn-small" style={{ width: '100%' }}>
                <Edit size={16} />
                Reassign Lead
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Status Update Modal */}
      {showStatusModal && (
        <div className="modal-overlay fade-in">
          <div className="modal-content slide-in">
            <div className="modal-header">
              <h3>Update Lead Status</h3>
              <button className="modal-close" onClick={() => setShowStatusModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">New Status</label>
                <select
                  className="form-select"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  <option value="">Select new status</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="qualified">Qualified</option>
                  <option value="not-interested">Not Interested</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Note (Optional)</label>
                <textarea
                  className="form-textarea"
                  placeholder="Add a note about this status change..."
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowStatusModal(false)}>
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleStatusUpdate}
                disabled={!newStatus}
              >
                <Save size={16} />
                Update Status
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LeadDetails
