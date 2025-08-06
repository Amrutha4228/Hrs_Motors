import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Plus, 
  Save, 
  X,
  Upload,
  Download,
  Users,
  Filter,
  Search,
  CheckCircle,
  AlertCircle,
  Target,
  DollarSign,
  Phone,
  Mail,
  Calendar,
  User
} from 'lucide-react'
import { addNewLead, salesTeam, leadSources, vehicleTypes, mockLeads } from '../data/mockData'

const LeadManagement = () => {
  const navigate = useNavigate()
  const [showAddForm, setShowAddForm] = useState(false)
  const [bulkUpdateMode, setBulkUpdateMode] = useState(false)
  const [selectedLeads, setSelectedLeads] = useState([])
  const [bulkStatus, setBulkStatus] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  // Form state for new lead
  const [newLead, setNewLead] = useState({
    name: '',
    email: '',
    phone: '',
    source: 'Website',
    interest: 'Sedan',
    budget: '',
    assignedTo: salesTeam[0].name,
    priority: 'medium',
    notes: '',
    location: ''
  })

  const [formErrors, setFormErrors] = useState({})

  const validateForm = () => {
    const errors = {}
    
    if (!newLead.name.trim()) {
      errors.name = 'Name is required'
    }
    
    if (!newLead.email.trim()) {
      errors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newLead.email)) {
      errors.email = 'Please enter a valid email address'
    }
    
    if (!newLead.phone.trim()) {
      errors.phone = 'Phone number is required'
    } else if (!/^\+?[\d\s\-()]{10,}$/.test(newLead.phone)) {
      errors.phone = 'Please enter a valid phone number'
    }
    
    if (!newLead.budget.trim()) {
      errors.budget = 'Budget range is required'
    }

    if (!newLead.location.trim()) {
      errors.location = 'Location is required'
    }
    
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleInputChange = (field, value) => {
    setNewLead(prev => ({
      ...prev,
      [field]: value
    }))
    
    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({
        ...prev,
        [field]: ''
      }))
    }
  }

  const handleSubmitNewLead = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    
    // Simulate API call
    setTimeout(() => {
      try {
        const result = addNewLead(newLead)
        setSubmitSuccess(true)
        
        // Reset form after success
        setTimeout(() => {
          setNewLead({
            name: '',
            email: '',
            phone: '',
            source: 'Website',
            interest: 'Sedan',
            budget: '',
            assignedTo: salesTeam[0].name,
            priority: 'medium',
            notes: '',
            location: ''
          })
          setShowAddForm(false)
          setSubmitSuccess(false)
          setIsSubmitting(false)
          navigate('/leads')
        }, 1500)
      } catch (error) {
        console.error('Error adding lead:', error)
        setIsSubmitting(false)
      }
    }, 1000)
  }

  const handleBulkUpdate = () => {
    if (selectedLeads.length === 0 || !bulkStatus) {
      alert('Please select leads and choose a status')
      return
    }
    
    // Simulate bulk update
    console.log('Bulk updating leads:', selectedLeads, 'to status:', bulkStatus)
    setBulkUpdateMode(false)
    setSelectedLeads([])
    setBulkStatus('')
  }

  const toggleLeadSelection = (leadId) => {
    setSelectedLeads(prev => 
      prev.includes(leadId) 
        ? prev.filter(id => id !== leadId)
        : [...prev, leadId]
    )
  }

  return (
    <div className="fade-in">
      {/* Enhanced Page Header */}
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Lead Management</h1>
            <p>Add new leads and manage existing ones efficiently</p>
            <div style={{ 
              display: 'flex', 
              gap: 'var(--space-lg)', 
              marginTop: 'var(--space-md)',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                <Users size={16} style={{ color: 'var(--brand-primary)' }} />
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  {mockLeads.length} total leads
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                <Target size={16} style={{ color: 'var(--status-qualified)' }} />
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  {salesTeam.length} sales team members
                </span>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
            <button 
              className="btn btn-secondary"
              onClick={() => setBulkUpdateMode(!bulkUpdateMode)}
            >
              <Filter size={16} />
              Bulk Update
            </button>
            <button className="btn btn-secondary">
              <Upload size={16} />
              Import
            </button>
            <button 
              className="btn btn-primary"
              onClick={() => setShowAddForm(true)}
            >
              <Plus size={16} />
              Add New Lead
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Add New Lead Form */}
      {showAddForm && (
        <div className="modal-overlay fade-in">
          <div className="modal-content slide-in" style={{ maxWidth: '800px', maxHeight: '90vh', overflow: 'auto' }}>
            <div className="modal-header">
              <h3>
                <Plus size={20} />
                Add New Lead
              </h3>
              <button 
                className="modal-close"
                onClick={() => setShowAddForm(false)}
                disabled={isSubmitting}
              >
                <X size={20} />
              </button>
            </div>
            
            {submitSuccess ? (
              <div className="modal-body" style={{ textAlign: 'center', padding: 'var(--space-xxl)' }}>
                <CheckCircle size={64} style={{ color: 'var(--status-qualified)', marginBottom: 'var(--space-lg)' }} />
                <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-sm)' }}>Lead Added Successfully!</h3>
                <p style={{ color: 'var(--text-secondary)' }}>The new lead has been added to your system and assigned to {newLead.assignedTo}</p>
                <div className="loading-spinner" style={{ margin: 'var(--space-lg) auto' }}></div>
              </div>
            ) : (
              <form onSubmit={handleSubmitNewLead}>
                <div className="modal-body">
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-lg)' }}>
                    {/* Personal Information Section */}
                    <div>
                      <h4 style={{ 
                        color: 'var(--text-primary)', 
                        marginBottom: 'var(--space-md)',
                        paddingBottom: 'var(--space-sm)',
                        borderBottom: '2px solid var(--brand-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-xs)'
                      }}>
                        <User size={18} />
                        Personal Information
                      </h4>

                      <div className="form-group">
                        <label className="form-label">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          className={`form-input ${formErrors.name ? 'error' : ''}`}
                          placeholder="Enter full name"
                          value={newLead.name}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          disabled={isSubmitting}
                        />
                        {formErrors.name && (
                          <div className="form-error">
                            <AlertCircle size={14} />
                            {formErrors.name}
                          </div>
                        )}
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          <Mail size={14} style={{ marginRight: 'var(--space-xs)' }} />
                          Email Address *
                        </label>
                        <input
                          type="email"
                          className={`form-input ${formErrors.email ? 'error' : ''}`}
                          placeholder="Enter email address"
                          value={newLead.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          disabled={isSubmitting}
                        />
                        {formErrors.email && (
                          <div className="form-error">
                            <AlertCircle size={14} />
                            {formErrors.email}
                          </div>
                        )}
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          <Phone size={14} style={{ marginRight: 'var(--space-xs)' }} />
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          className={`form-input ${formErrors.phone ? 'error' : ''}`}
                          placeholder="Enter phone number"
                          value={newLead.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          disabled={isSubmitting}
                        />
                        {formErrors.phone && (
                          <div className="form-error">
                            <AlertCircle size={14} />
                            {formErrors.phone}
                          </div>
                        )}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Location *</label>
                        <input
                          type="text"
                          className={`form-input ${formErrors.location ? 'error' : ''}`}
                          placeholder="Enter location (city, state)"
                          value={newLead.location}
                          onChange={(e) => handleInputChange('location', e.target.value)}
                          disabled={isSubmitting}
                        />
                        {formErrors.location && (
                          <div className="form-error">
                            <AlertCircle size={14} />
                            {formErrors.location}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Lead Information Section */}
                    <div>
                      <h4 style={{ 
                        color: 'var(--text-primary)', 
                        marginBottom: 'var(--space-md)',
                        paddingBottom: 'var(--space-sm)',
                        borderBottom: '2px solid var(--brand-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-xs)'
                      }}>
                        <Target size={18} />
                        Lead Information
                      </h4>

                      <div className="form-group">
                        <label className="form-label">Lead Source</label>
                        <select
                          className="form-select"
                          value={newLead.source}
                          onChange={(e) => handleInputChange('source', e.target.value)}
                          disabled={isSubmitting}
                        >
                          {leadSources.map(source => (
                            <option key={source} value={source}>{source}</option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Vehicle Interest</label>
                        <select
                          className="form-select"
                          value={newLead.interest}
                          onChange={(e) => handleInputChange('interest', e.target.value)}
                          disabled={isSubmitting}
                        >
                          {vehicleTypes.map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          <DollarSign size={14} style={{ marginRight: 'var(--space-xs)' }} />
                          Budget Range *
                        </label>
                        <select
                          className={`form-select ${formErrors.budget ? 'error' : ''}`}
                          value={newLead.budget}
                          onChange={(e) => handleInputChange('budget', e.target.value)}
                          disabled={isSubmitting}
                        >
                          <option value="">Select budget range</option>
                          <option value="Under $20,000">Under $20,000</option>
                          <option value="$20,000 - $30,000">$20,000 - $30,000</option>
                          <option value="$30,000 - $50,000">$30,000 - $50,000</option>
                          <option value="$50,000 - $75,000">$50,000 - $75,000</option>
                          <option value="Over $75,000">Over $75,000</option>
                        </select>
                        {formErrors.budget && (
                          <div className="form-error">
                            <AlertCircle size={14} />
                            {formErrors.budget}
                          </div>
                        )}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Assigned Sales Rep</label>
                        <select
                          className="form-select"
                          value={newLead.assignedTo}
                          onChange={(e) => handleInputChange('assignedTo', e.target.value)}
                          disabled={isSubmitting}
                        >
                          {salesTeam.map(member => (
                            <option key={member.name} value={member.name}>
                              {member.name} ({member.role})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Priority Level</label>
                        <select
                          className="form-select"
                          value={newLead.priority}
                          onChange={(e) => handleInputChange('priority', e.target.value)}
                          disabled={isSubmitting}
                        >
                          <option value="low">Low Priority</option>
                          <option value="medium">Medium Priority</option>
                          <option value="high">High Priority</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Notes Section - Full Width */}
                  <div className="form-group" style={{ marginTop: 'var(--space-lg)' }}>
                    <label className="form-label">Additional Notes</label>
                    <textarea
                      className="form-textarea"
                      placeholder="Add any additional notes about this lead..."
                      value={newLead.notes}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                      rows={4}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button 
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowAddForm(false)}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="loading-spinner" style={{ width: '16px', height: '16px' }}></div>
                        Adding Lead...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        Add Lead
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Enhanced Bulk Update Mode */}
      {bulkUpdateMode && (
        <div className="card hover-lift fade-in" style={{ marginBottom: 'var(--space-xl)', animationDelay: '0.1s' }}>
          <div className="card-header">
            <h3 className="card-title">
              <Filter size={20} />
              Bulk Update Mode
            </h3>
            <button 
              className="btn btn-secondary btn-small"
              onClick={() => setBulkUpdateMode(false)}
            >
              <X size={16} />
              Exit Bulk Mode
            </button>
          </div>
          <div className="card-content">
            <div style={{ display: 'flex', gap: 'var(--space-lg)', alignItems: 'end' }}>
              <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
                <label className="form-label">Select Status for Bulk Update</label>
                <select
                  className="form-select"
                  value={bulkStatus}
                  onChange={(e) => setBulkStatus(e.target.value)}
                >
                  <option value="">Choose new status</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="qualified">Qualified</option>
                  <option value="not-interested">Not Interested</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                <span style={{
                  background: 'var(--bg-tertiary)',
                  padding: 'var(--space-sm)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  fontSize: '0.875rem',
                  color: 'var(--text-secondary)'
                }}>
                  {selectedLeads.length} leads selected
                </span>
                <button 
                  className="btn btn-primary"
                  onClick={handleBulkUpdate}
                  disabled={selectedLeads.length === 0 || !bulkStatus}
                >
                  <CheckCircle size={16} />
                  Update Selected
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Quick Stats */}
      <div className="stats-grid fade-in" style={{ animationDelay: '0.2s', marginBottom: 'var(--space-xl)' }}>
        <div className="stat-card hover-lift">
          <div className="stat-info">
            <h3>{mockLeads.length}</h3>
            <p>Total Leads</p>
          </div>
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-primary-dark))' }}>
            <Users size={24} />
          </div>
        </div>
        <div className="stat-card hover-lift">
          <div className="stat-info">
            <h3>{mockLeads.filter(l => l.status === 'new').length}</h3>
            <p>New Leads</p>
          </div>
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, var(--status-new), #0891b2)' }}>
            <Target size={24} />
          </div>
        </div>
        <div className="stat-card hover-lift">
          <div className="stat-info">
            <h3>{mockLeads.filter(l => l.status === 'qualified').length}</h3>
            <p>Qualified</p>
          </div>
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, var(--status-qualified), #059669)' }}>
            <CheckCircle size={24} />
          </div>
        </div>
        <div className="stat-card hover-lift">
          <div className="stat-info">
            <h3>{salesTeam.length}</h3>
            <p>Sales Team</p>
          </div>
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, var(--status-contacted), #d97706)' }}>
            <User size={24} />
          </div>
        </div>
      </div>

      {/* Enhanced Recent Leads Management */}
      <div className="card hover-lift fade-in" style={{ animationDelay: '0.3s' }}>
        <div className="card-header">
          <h3 className="card-title">
            <Users size={20} />
            Recent Leads
          </h3>
          <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            <button className="btn btn-secondary btn-small">
              <Download size={16} />
              Export
            </button>
            <button className="btn btn-secondary btn-small">
              <Search size={16} />
              View All
            </button>
          </div>
        </div>
        <div className="card-content" style={{ padding: 0 }}>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  {bulkUpdateMode && <th style={{ width: '50px' }}>Select</th>}
                  <th>Lead</th>
                  <th>Contact</th>
                  <th>Interest</th>
                  <th>Status</th>
                  <th>Assigned To</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {mockLeads.slice(0, 10).map((lead, index) => (
                  <tr key={lead.id} className="slide-in" style={{ animationDelay: `${0.05 * index}s` }}>
                    {bulkUpdateMode && (
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedLeads.includes(lead.id)}
                          onChange={() => toggleLeadSelection(lead.id)}
                          style={{ 
                            width: '16px', 
                            height: '16px',
                            accentColor: 'var(--brand-primary)'
                          }}
                        />
                      </td>
                    )}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                        <div style={{
                          width: '32px',
                          height: '32px',
                          background: 'var(--bg-gradient)',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '0.75rem',
                          fontWeight: '600'
                        }}>
                          {lead.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{lead.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>ID: {lead.id}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.875rem' }}>
                        <div style={{ color: 'var(--text-primary)' }}>{lead.email}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>{lead.phone}</div>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{lead.interest}</td>
                    <td>
                      <span className={`status-badge ${lead.status}`}>
                        {lead.status.replace('-', ' ')}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{lead.assignedTo}</td>
                    <td style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{lead.createdDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LeadManagement
