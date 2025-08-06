import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Search, 
  Filter, 
  Users, 
  Phone, 
  Mail, 
  Eye,
  Edit,
  ArrowUpDown,
  Download,
  RefreshCw,
  Calendar,
  User,
  Target,
  Star,
  Clock
} from 'lucide-react'
import { mockLeads, salesTeam } from '../data/mockData'

const LeadListing = () => {
  const navigate = useNavigate()
  const [leads, setLeads] = useState([])
  const [filteredLeads, setFilteredLeads] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [assigneeFilter, setAssigneeFilter] = useState('all')
  const [sortBy, setSortBy] = useState('date')
  const [sortOrder, setSortOrder] = useState('desc')

  useEffect(() => {
    // Simulate loading state for professional UX
    setIsLoading(true)
    
    setTimeout(() => {
      setLeads(mockLeads)
      setFilteredLeads(mockLeads)
      setIsLoading(false)
    }, 600)
  }, [])

  useEffect(() => {
    let filtered = [...leads]

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(lead => 
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.phone.includes(searchTerm) ||
        lead.company?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(lead => lead.status === statusFilter)
    }

    // Apply source filter  
    if (sourceFilter !== 'all') {
      filtered = filtered.filter(lead => lead.source === sourceFilter)
    }

    // Apply assignee filter
    if (assigneeFilter !== 'all') {
      filtered = filtered.filter(lead => lead.assignedTo === assigneeFilter)
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue, bValue
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase()
          bValue = b.name.toLowerCase()
          break
        case 'date':
          aValue = new Date(a.createdDate)
          bValue = new Date(b.createdDate)
          break
        case 'status':
          aValue = a.status
          bValue = b.status
          break
        default:
          aValue = a.createdDate
          bValue = b.createdDate
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

    setFilteredLeads(filtered)
  }, [leads, searchTerm, statusFilter, sourceFilter, assigneeFilter, sortBy, sortOrder])

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('desc')
    }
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
      case 'high': return <Star size={14} fill="var(--status-qualified)" color="var(--status-qualified)" />
      case 'medium': return <Target size={14} color="var(--status-contacted)" />
      case 'low': return <Clock size={14} color="var(--text-secondary)" />
      default: return null
    }
  }

  // Loading skeleton component
  const LoadingSkeleton = () => (
    <tr>
      {[...Array(8)].map((_, index) => (
        <td key={index}>
          <div className="loading-skeleton" style={{ 
            height: '20px', 
            borderRadius: 'var(--radius-sm)',
            width: index === 0 ? '120px' : index === 1 ? '180px' : '100px'
          }}></div>
        </td>
      ))}
    </tr>
  )

  const uniqueSources = [...new Set(leads.map(lead => lead.source))]
  const uniqueAssignees = [...new Set(leads.map(lead => lead.assignedTo))]

  return (
    <div className="fade-in">
      {/* Enhanced Page Header */}
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Lead Management</h1>
            <p>Manage and track all your leads efficiently</p>
            <div style={{ 
              display: 'flex', 
              gap: 'var(--space-lg)', 
              marginTop: 'var(--space-md)',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                <Users size={16} style={{ color: 'var(--brand-primary)' }} />
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  {filteredLeads.length} of {leads.length} leads
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                <Target size={16} style={{ color: 'var(--status-qualified)' }} />
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  {leads.filter(l => l.status === 'qualified').length} qualified
                </span>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
            <button className="btn btn-secondary">
              <Download size={16} />
              Export
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => window.location.reload()}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/lead-management')}
            >
              <Users size={16} />
              Add New Lead
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Filters Section */}
      <div className="card hover-lift fade-in" style={{ marginBottom: 'var(--space-xl)', animationDelay: '0.1s' }}>
        <div className="card-header">
          <h3 className="card-title">
            <Filter size={20} />
            Search & Filters
          </h3>
        </div>
        <div className="card-content">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--space-lg)' }}>
            {/* Search Bar */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Search Leads</label>
              <div style={{ position: 'relative' }}>
                <Search size={16} style={{ 
                  position: 'absolute', 
                  left: 'var(--space-sm)', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  color: 'var(--text-secondary)'
                }} />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search by name, email, phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="qualified">Qualified</option>
                <option value="not-interested">Not Interested</option>
              </select>
            </div>

            {/* Source Filter */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Lead Source</label>
              <select
                className="form-select"
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
              >
                <option value="all">All Sources</option>
                {uniqueSources.map(source => (
                  <option key={source} value={source}>{source}</option>
                ))}
              </select>
            </div>

            {/* Assignee Filter */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Assigned To</label>
              <select
                className="form-select"
                value={assigneeFilter}
                onChange={(e) => setAssigneeFilter(e.target.value)}
              >
                <option value="all">All Team Members</option>
                {uniqueAssignees.map(assignee => (
                  <option key={assignee} value={assignee}>{assignee}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Leads Table */}
      <div className="card hover-lift fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="card-header">
          <h3 className="card-title">
            <Users size={20} />
            Lead List ({filteredLeads.length})
          </h3>
          <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Sort by:
            </span>
            <select
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ width: 'auto', minWidth: '120px' }}
            >
              <option value="date">Date</option>
              <option value="name">Name</option>
              <option value="status">Status</option>
            </select>
          </div>
        </div>
        <div className="card-content" style={{ padding: 0 }}>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                      Lead
                      <ArrowUpDown size={14} />
                    </div>
                  </th>
                  <th>Contact Information</th>
                  <th>Vehicle Interest</th>
                  <th onClick={() => handleSort('status')} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                      Status
                      <ArrowUpDown size={14} />
                    </div>
                  </th>
                  <th>Source</th>
                  <th>Assigned To</th>
                  <th onClick={() => handleSort('date')} style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                      Date
                      <ArrowUpDown size={14} />
                    </div>
                  </th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  [...Array(5)].map((_, index) => (
                    <LoadingSkeleton key={index} />
                  ))
                ) : filteredLeads.length > 0 ? (
                  filteredLeads.map((lead, index) => (
                    <tr key={lead.id} className="slide-in" style={{ animationDelay: `${0.05 * index}s` }}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                          <div style={{
                            width: '40px',
                            height: '40px',
                            background: 'var(--bg-gradient)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '0.875rem',
                            fontWeight: '600'
                          }}>
                            {lead.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                              {lead.name}
                            </div>
                            <div style={{ 
                              fontSize: '0.75rem', 
                              color: 'var(--text-secondary)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 'var(--space-xs)'
                            }}>
                              {getPriorityIcon(lead.priority)}
                              ID: {lead.id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.875rem' }}>
                          <div style={{ 
                            color: 'var(--text-primary)', 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: 'var(--space-xs)',
                            marginBottom: 'var(--space-xs)'
                          }}>
                            <Mail size={12} />
                            {lead.email}
                          </div>
                          <div style={{ 
                            color: 'var(--text-secondary)',
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: 'var(--space-xs)'
                          }}>
                            <Phone size={12} />
                            {lead.phone}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.875rem' }}>
                          <div style={{ color: 'var(--text-primary)', fontWeight: '500' }}>
                            {lead.interest}
                          </div>
                          <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                            Budget: {lead.budget || 'Not specified'}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${lead.status}`}>
                          {lead.status.replace('-', ' ')}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        {lead.source}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                          <User size={14} style={{ color: 'var(--brand-primary)' }} />
                          <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                            {lead.assignedTo}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                          <Calendar size={12} style={{ color: 'var(--text-secondary)' }} />
                          <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                            {lead.createdDate}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                          <button 
                            className="btn btn-icon"
                            onClick={() => navigate(`/leads/${lead.id}`)}
                            title="View Details"
                          >
                            <Eye size={14} />
                          </button>
                          <button 
                            className="btn btn-icon"
                            title="Edit Lead"
                          >
                            <Edit size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: 'var(--space-xxl)' }}>
                      <div style={{ color: 'var(--text-secondary)' }}>
                        <Users size={48} style={{ margin: '0 auto var(--space-md)', opacity: 0.5 }} />
                        <p>No leads found matching your criteria</p>
                        <button 
                          className="btn btn-primary"
                          onClick={() => navigate('/lead-management')}
                          style={{ marginTop: 'var(--space-md)' }}
                        >
                          Add Your First Lead
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LeadListing
