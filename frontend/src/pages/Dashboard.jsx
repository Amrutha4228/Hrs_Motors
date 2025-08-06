import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Users, 
  Phone, 
  CheckCircle, 
  XCircle, 
  TrendingUp,
  Calendar,
  Target,
  Award,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Star,
  Filter,
  RefreshCw,
  Car,
  DollarSign,
  MessageSquare,
  BarChart3,
  Eye,
  ShoppingBag,
  ArrowRight
} from 'lucide-react'
import { getLeadStats, getLeadsBySource, mockLeads } from '../data/mockData'
import { realCarsData, realCustomersData, salesAnalyticsData, customerMessages } from '../data/realData'
import { useAuth } from '../context/AuthContext'

const Dashboard = () => {
  const [stats, setStats] = useState({})
  const [sourceData, setSourceData] = useState({})
  const [recentLeads, setRecentLeads] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('7d')
  const { user } = useAuth()

  useEffect(() => {
    // Simulate loading state for professional UX
    setIsLoading(true)
    
    setTimeout(() => {
      setStats(getLeadStats())
      setSourceData(getLeadsBySource())
      
      // Get 5 most recent leads
      const recent = mockLeads
        .sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate))
        .slice(0, 5)
      setRecentLeads(recent)
      setIsLoading(false)
    }, 800)
  }, [timeRange])

  // Get role-specific data
  const getRoleSpecificStats = () => {
    const { monthlyStats } = salesAnalyticsData;
    
    switch (user?.role) {
      case 'manager':
        return [
          { title: 'Total Sales This Month', value: monthlyStats.currentMonth.totalSales, icon: Car, color: '#2563eb', trend: 'up', trendValue: '7.8%' },
          { title: 'Monthly Revenue', value: `$${(monthlyStats.currentMonth.totalRevenue / 1000000).toFixed(1)}M`, icon: DollarSign, color: '#059669', trend: 'up', trendValue: '12.3%' },
          { title: 'Active Customers', value: realCustomersData.length, icon: Users, color: '#7c3aed', trend: 'up', trendValue: '5.2%' },
          { title: 'Conversion Rate', value: `${monthlyStats.currentMonth.conversionRate}%`, icon: TrendingUp, color: '#dc2626', trend: 'up', trendValue: '2.1%' }
        ];
      
      case 'salesrep':
        const mySales = 15; // This would come from real data based on user ID
        const myRevenue = 675000;
        const myCustomers = realCustomersData.filter(c => c.purchaseHistory.some(p => p.salesRep === user.name)).length;
        const myMessages = customerMessages.filter(m => m.salesRepName === user.name).length;
        
        return [
          { title: 'My Sales This Month', value: mySales, icon: Car, color: '#2563eb', trend: 'up', trendValue: '15.2%' },
          { title: 'My Revenue', value: `$${(myRevenue / 1000).toFixed(0)}K`, icon: DollarSign, color: '#059669', trend: 'up', trendValue: '8.7%' },
          { title: 'My Customers', value: myCustomers, icon: Users, color: '#7c3aed', trend: 'up', trendValue: '3.1%' },
          { title: 'New Messages', value: myMessages, icon: MessageSquare, color: '#f59e0b', trend: 'neutral', trendValue: '0%' }
        ];
      
      case 'customer':
        const myPurchases = realCustomersData.find(c => c.email === user?.email)?.totalPurchases || 0;
        const mySpent = realCustomersData.find(c => c.email === user?.email)?.totalSpent || 0;
        const availableCars = realCarsData.filter(car => car.status === 'Available').length;
        
        return [
          { title: 'My Purchases', value: myPurchases, icon: Car, color: '#2563eb', trend: 'neutral', trendValue: '0%' },
          { title: 'Total Spent', value: `$${mySpent.toLocaleString()}`, icon: DollarSign, color: '#059669', trend: 'neutral', trendValue: '0%' },
          { title: 'Available Cars', value: availableCars, icon: Star, color: '#7c3aed', trend: 'up', trendValue: '5%' },
          { title: 'Service Appointments', value: 2, icon: Calendar, color: '#f59e0b', trend: 'neutral', trendValue: '0%' }
        ];
      
      default:
        return [
          { title: 'Total Leads', value: stats.total || 0, icon: Users, color: '#2563eb', trend: 'up', trendValue: '12%' },
          { title: 'Contacted', value: stats.contacted || 0, icon: Phone, color: '#059669', trend: 'up', trendValue: '8%' },
          { title: 'Qualified', value: stats.qualified || 0, icon: CheckCircle, color: '#7c3aed', trend: 'up', trendValue: '15%' },
          { title: 'Not Interested', value: stats.notInterested || 0, icon: XCircle, color: '#dc2626', trend: 'down', trendValue: '5%' }
        ];
    }
  }

  const StatCard = ({ title, value, icon: Icon, color, trend, trendValue }) => (
    <div className="stat-card hover-lift fade-in" style={{ animationDelay: '0.1s' }}>
      <div className="stat-info">
        <h3 style={{ color: 'var(--text-primary)' }}>{isLoading ? '---' : value}</h3>
        <p>{title}</p>
        {trend && (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 'var(--space-xs)',
            marginTop: 'var(--space-xs)',
            fontSize: '0.75rem',
            color: trend === 'up' ? 'var(--status-qualified)' : 'var(--status-not-interested)'
          }}>
            {trend === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            <span>{trendValue}% vs last week</span>
          </div>
        )}
      </div>
      <div className="stat-icon" style={{ background: color }}>
        {isLoading ? (
          <div className="loading-spinner" style={{ border: '3px solid rgba(255,255,255,0.3)', borderTopColor: 'white' }}></div>
        ) : (
          <Icon size={24} />
        )}
      </div>
    </div>
  )

  return (
    <>
      <div className="fade-in">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>
              Welcome back, {user?.name || 'User'}! 
              <span className="role-badge" style={{ 
                backgroundColor: user?.role === 'manager' ? '#dc2626' : user?.role === 'salesrep' ? '#059669' : '#2563eb',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '12px',
                fontSize: '0.75rem',
                fontWeight: '600',
                marginLeft: '12px',
                textTransform: 'uppercase'
              }}>
                {user?.role === 'salesrep' ? 'Sales Rep' : user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
              </span>
            </h1>
            <p>
              {user?.role === 'manager' && "Monitor your team's performance and business metrics"}
              {user?.role === 'salesrep' && "Track your sales performance and customer interactions"}
              {user?.role === 'customer' && "Manage your vehicle purchases and service requests"}
              {!user?.role && "Here's an overview of your lead management activities"}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center' }}>
            <select 
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="form-select"
              style={{ width: 'auto', minWidth: '120px' }}
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
            <button 
              className="btn btn-secondary btn-small"
              onClick={() => window.location.reload()}
              disabled={isLoading}
            >
              <RefreshCw size={16} className={isLoading ? 'loading-spinner' : ''} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Key Performance Indicators */}
      <div className="stats-grid">
        {getRoleSpecificStats().map((metric, index) => (
          <StatCard
            key={metric.title}
            title={metric.title}
            value={metric.value}
            icon={metric.icon}
            color={`linear-gradient(135deg, ${metric.color}, ${metric.color}dd)`}
            trend={metric.trend}
            trendValue={metric.trendValue?.replace('%', '')}
          />
        ))}
      </div>

      {/* Customer-specific Car Showcase Section */}
      {user?.role === 'customer' && (
        <div className="customer-showcase-section" style={{ marginBottom: 'var(--space-xl)' }}>
          <div className="customer-showcase-card hover-lift fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="showcase-header">
              <div className="showcase-icon">
                <Car size={32} />
              </div>
              <div className="showcase-content">
                <h2>Discover Your Next Vehicle</h2>
                <p>Browse our latest inventory of premium cars, view your recently explored vehicles, and manage your purchases all in one place.</p>
              </div>
            </div>
            
            <div className="showcase-features">
              <div className="feature-item">
                <div className="feature-icon">
                  <Star size={20} />
                </div>
                <div>
                  <h4>New Arrivals</h4>
                  <p>Latest vehicles in our inventory</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">
                  <Eye size={20} />
                </div>
                <div>
                  <h4>Recently Viewed</h4>
                  <p>Continue where you left off</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">
                  <ShoppingBag size={20} />
                </div>
                <div>
                  <h4>My Purchases</h4>
                  <p>View your vehicle history</p>
                </div>
              </div>
            </div>

            <div className="showcase-actions">
              <Link to="/cars" className="btn-browse-cars">
                <Car size={20} />
                Browse Cars
                <ArrowRight size={16} />
              </Link>
              <button className="btn-secondary">
                <MessageSquare size={16} />
                Contact Sales Rep
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid-2">
        {/* Enhanced Lead Sources */}
        <div className="card hover-lift fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="card-header">
            <h3 className="card-title">
              <Target size={20} />
              Lead Sources Performance
            </h3>
          </div>
          <div className="card-content">
            {isLoading ? (
              <div style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
                <div className="loading-spinner" style={{ margin: '0 auto' }}></div>
                <p style={{ marginTop: 'var(--space-md)', color: 'var(--text-muted)' }}>Loading data...</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                {Object.entries(sourceData).map(([source, count], index) => {
                  const percentage = ((count / stats.total) * 100).toFixed(1)
                  return (
                    <div key={source} className="slide-in" style={{ animationDelay: `${0.1 * index}s` }}>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 'var(--space-sm)'
                      }}>
                        <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{source}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                          <span style={{ 
                            background: 'var(--brand-primary)', 
                            color: 'white', 
                            padding: '2px 8px', 
                            borderRadius: '12px',
                            fontSize: '0.75rem',
                            fontWeight: '600'
                          }}>
                            {count}
                          </span>
                          <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                            {percentage}%
                          </span>
                        </div>
                      </div>
                      <div style={{
                        background: 'var(--bg-tertiary)',
                        height: '8px',
                        borderRadius: '4px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          background: 'var(--bg-gradient)',
                          height: '100%',
                          width: `${percentage}%`,
                          borderRadius: '4px',
                          transition: 'width 1s ease-out',
                          animationDelay: `${0.5 + 0.1 * index}s`
                        }}></div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Conversion Funnel */}
        <div className="card hover-lift fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="card-header">
            <h3 className="card-title">
              <TrendingUp size={20} />
              Lead Conversion Funnel
            </h3>
          </div>
          <div className="card-content">
            {isLoading ? (
              <div style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
                <div className="loading-spinner" style={{ margin: '0 auto' }}></div>
                <p style={{ marginTop: 'var(--space-md)', color: 'var(--text-muted)' }}>Loading data...</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                {[
                  { label: 'Total Leads', value: stats.total, color: 'var(--status-new)', percentage: 100 },
                  { label: 'Contacted', value: stats.contacted, color: 'var(--status-contacted)', percentage: (stats.contacted / stats.total) * 100 },
                  { label: 'Qualified', value: stats.qualified, color: 'var(--status-qualified)', percentage: (stats.qualified / stats.total) * 100 }
                ].map((stage, index) => (
                  <div key={stage.label} className="slide-in" style={{ animationDelay: `${0.2 * index}s` }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 'var(--space-sm)'
                    }}>
                      <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{stage.label}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                        <span style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>{stage.value}</span>
                        <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                          ({stage.percentage.toFixed(1)}%)
                        </span>
                      </div>
                    </div>
                    <div style={{ 
                      background: 'var(--bg-tertiary)', 
                      height: '12px', 
                      borderRadius: '6px',
                      overflow: 'hidden',
                      position: 'relative'
                    }}>
                      <div style={{ 
                        background: stage.color, 
                        height: '100%', 
                        width: `${stage.percentage}%`,
                        borderRadius: '6px',
                        transition: 'width 1.5s ease-out',
                        animationDelay: `${0.5 + 0.2 * index}s`,
                        position: 'relative',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          position: 'absolute',
                          top: 0,
                          left: '-100%',
                          width: '100%',
                          height: '100%',
                          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                          animation: 'shimmer 2s ease-out',
                          animationDelay: `${1 + 0.2 * index}s`
                        }}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Enhanced Bottom Section */}
      <div className="grid-2" style={{ marginTop: 'var(--space-xl)' }}>
        {/* Enhanced Recent Leads */}
        <div className="card hover-lift fade-in" style={{ animationDelay: '0.4s' }}>
          <div className="card-header">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="card-title">
                <Clock size={20} />
                Recent Leads
              </h3>
              <span style={{
                background: 'var(--bg-tertiary)',
                color: 'var(--text-secondary)',
                padding: 'var(--space-xs) var(--space-sm)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.75rem',
                fontWeight: '600'
              }}>
                Last 24 hours
              </span>
            </div>
          </div>
          <div className="card-content" style={{ padding: 0 }}>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Lead</th>
                    <th>Source</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    Array.from({ length: 3 }).map((_, index) => (
                      <tr key={index}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <div style={{ 
                              width: '32px', 
                              height: '32px', 
                              background: 'var(--bg-tertiary)', 
                              borderRadius: '50%',
                              animation: 'shimmer 1.5s infinite'
                            }}></div>
                            <div style={{ width: '120px', height: '16px', background: 'var(--bg-tertiary)', borderRadius: '4px', animation: 'shimmer 1.5s infinite' }}></div>
                          </div>
                        </td>
                        <td><div style={{ width: '80px', height: '16px', background: 'var(--bg-tertiary)', borderRadius: '4px', animation: 'shimmer 1.5s infinite' }}></div></td>
                        <td><div style={{ width: '60px', height: '20px', background: 'var(--bg-tertiary)', borderRadius: '10px', animation: 'shimmer 1.5s infinite' }}></div></td>
                        <td><div style={{ width: '70px', height: '16px', background: 'var(--bg-tertiary)', borderRadius: '4px', animation: 'shimmer 1.5s infinite' }}></div></td>
                      </tr>
                    ))
                  ) : (
                    recentLeads.map((lead, index) => (
                      <tr key={lead.id} className="slide-in" style={{ animationDelay: `${0.1 * index}s` }}>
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
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{lead.interest}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span style={{
                            background: 'var(--bg-tertiary)',
                            color: 'var(--text-secondary)',
                            padding: 'var(--space-xs) var(--space-sm)',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.75rem',
                            fontWeight: '600'
                          }}>
                            {lead.source}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${lead.status}`}>
                            {lead.status.replace('-', ' ')}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                          {lead.createdDate}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Enhanced Team Performance */}
        <div className="card hover-lift fade-in" style={{ animationDelay: '0.5s' }}>
          <div className="card-header">
            <h3 className="card-title">
              <Award size={20} />
              Team Performance
            </h3>
          </div>
          <div className="card-content">
            {isLoading ? (
              <div style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
                <div className="loading-spinner" style={{ margin: '0 auto' }}></div>
                <p style={{ marginTop: 'var(--space-md)', color: 'var(--text-muted)' }}>Loading data...</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
                {[
                  { name: 'Sarah Johnson', leads: 3, qualified: 2, new: 1, score: 95 },
                  { name: 'Mike Wilson', leads: 3, contacted: 2, notInterested: 1, score: 78 }
                ].map((member, index) => (
                  <div key={member.name} className="slide-in" style={{ animationDelay: `${0.2 * index}s` }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 'var(--space-md)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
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
                          {member.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{member.name}</div>
                          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                            {member.qualified && `${member.qualified} Qualified`}
                            {member.contacted && `${member.contacted} Contacted`}
                            {member.new && ` • ${member.new} New`}
                            {member.notInterested && ` • ${member.notInterested} Not Interested`}
                          </div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{
                          background: member.score >= 90 ? 'var(--status-qualified)' : 'var(--status-contacted)',
                          color: 'white',
                          padding: 'var(--space-xs) var(--space-sm)',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.875rem',
                          fontWeight: '600',
                          marginBottom: 'var(--space-xs)'
                        }}>
                          {member.score}%
                        </div>
                        <div style={{ 
                          fontSize: '0.75rem', 
                          color: 'var(--text-secondary)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 'var(--space-xs)'
                        }}>
                          <Star size={12} fill={member.score >= 90 ? 'var(--status-qualified)' : 'var(--status-contacted)'} />
                          {member.leads} leads
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <div style={{ 
                  marginTop: 'var(--space-lg)',
                  padding: 'var(--space-lg)',
                  background: 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius-lg)',
                  textAlign: 'center',
                  border: '1px solid var(--border-light)'
                }}>
                  <TrendingUp size={24} style={{ color: 'var(--status-qualified)', marginBottom: 'var(--space-sm)' }} />
                  <div style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--status-qualified)', marginBottom: 'var(--space-xs)' }}>
                    16.7% Conversion Rate
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    Above industry average of 12.3%
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>

    <style jsx={true}>{`
      .customer-showcase-section {
        margin: var(--space-xl) 0;
      }

      .customer-showcase-card {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border-radius: var(--radius-xl);
        padding: var(--space-xl);
        position: relative;
        overflow: hidden;
        border: none;
      }

      .customer-showcase-card::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%);
        pointer-events: none;
      }

      .showcase-header {
        display: flex;
        align-items: center;
        gap: var(--space-lg);
        margin-bottom: var(--space-xl);
        position: relative;
        z-index: 1;
      }

      .showcase-icon {
        width: 64px;
        height: 64px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: var(--radius-lg);
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.1);
      }

      .showcase-content h2 {
        font-size: 2rem;
        font-weight: 700;
        margin: 0 0 var(--space-sm);
        color: white;
      }

      .showcase-content p {
        margin: 0;
        opacity: 0.9;
        font-size: 1.125rem;
        line-height: 1.6;
      }

      .showcase-features {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: var(--space-lg);
        margin-bottom: var(--space-xl);
        position: relative;
        z-index: 1;
      }

      .feature-item {
        display: flex;
        align-items: center;
        gap: var(--space-md);
        padding: var(--space-md);
        background: rgba(255, 255, 255, 0.1);
        border-radius: var(--radius-lg);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.1);
      }

      .feature-icon {
        width: 40px;
        height: 40px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: var(--radius-md);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .feature-item h4 {
        margin: 0 0 var(--space-xs);
        font-size: 1rem;
        font-weight: 600;
        color: white;
      }

      .feature-item p {
        margin: 0;
        font-size: 0.875rem;
        opacity: 0.8;
      }

      .showcase-actions {
        display: flex;
        gap: var(--space-md);
        align-items: center;
        justify-content: center;
        position: relative;
        z-index: 1;
      }

      .btn-browse-cars {
        background: white;
        color: #667eea;
        padding: var(--space-md) var(--space-xl);
        border-radius: var(--radius-lg);
        font-weight: 600;
        font-size: 1.125rem;
        text-decoration: none;
        display: flex;
        align-items: center;
        gap: var(--space-sm);
        transition: all 0.3s ease;
        border: none;
        cursor: pointer;
        box-shadow: 0 4px 20px rgba(0,0,0,0.1);
      }

      .btn-browse-cars:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 30px rgba(0,0,0,0.15);
        color: #667eea;
        text-decoration: none;
      }

      .btn-secondary {
        background: rgba(255, 255, 255, 0.1);
        color: white;
        padding: var(--space-md) var(--space-lg);
        border-radius: var(--radius-lg);
        font-weight: 600;
        border: 1px solid rgba(255, 255, 255, 0.2);
        display: flex;
        align-items: center;
        gap: var(--space-sm);
        cursor: pointer;
        transition: all 0.3s ease;
        backdrop-filter: blur(10px);
      }

      .btn-secondary:hover {
        background: rgba(255, 255, 255, 0.2);
        transform: translateY(-1px);
      }

      @media (max-width: 768px) {
        .showcase-header {
          flex-direction: column;
          text-align: center;
        }

        .showcase-features {
          grid-template-columns: 1fr;
        }

        .showcase-actions {
          flex-direction: column;
        }

        .btn-browse-cars,
        .btn-secondary {
          width: 100%;
          justify-content: center;
        }

        .showcase-content h2 {
          font-size: 1.5rem;
        }
      }
    `}</style>
    </>
  )
}

export default Dashboard
