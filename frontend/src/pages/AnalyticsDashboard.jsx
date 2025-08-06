import React, { useState } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  Car, 
  Users, 
  BarChart3, 
  PieChart, 
  Calendar,
  Filter,
  Download,
  RefreshCw
} from 'lucide-react';
import { salesAnalyticsData, leadSourcesData, realCarsData } from '../data/realData';

const AnalyticsDashboard = () => {
  const [timeFilter, setTimeFilter] = useState('monthly');
  const [isLoading, setIsLoading] = useState(false);

  const refreshData = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1000);
  };

  const { monthlyStats, yearToDateStats, brandPerformance, salesRepPerformance } = salesAnalyticsData;

  const StatCard = ({ title, value, subtitle, icon: Icon, color, trend }) => (
    <div className="stat-card">
      <div className="stat-header">
        <div className="stat-icon" style={{ backgroundColor: color }}>
          <Icon size={24} color="white" />
        </div>
        <div className="stat-trend" style={{ color: trend > 0 ? '#10b981' : '#ef4444' }}>
          {trend > 0 ? '+' : ''}{trend}%
        </div>
      </div>
      <div className="stat-content">
        <h3 className="stat-value">{value}</h3>
        <p className="stat-title">{title}</p>
        <p className="stat-subtitle">{subtitle}</p>
      </div>
    </div>
  );

  return (
    <div className="analytics-dashboard">
      <div className="analytics-header">
        <div>
          <h1>Sales Analytics Dashboard</h1>
          <p>Comprehensive insights into HSR Motors performance</p>
        </div>
        <div className="analytics-controls">
          <select 
            value={timeFilter} 
            onChange={(e) => setTimeFilter(e.target.value)}
            className="filter-select"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
          <button onClick={refreshData} className="refresh-btn" disabled={isLoading}>
            <RefreshCw size={16} className={isLoading ? 'spinning' : ''} />
          </button>
          <button className="export-btn">
            <Download size={16} />
            Export Report
          </button>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="stats-grid">
        <StatCard
          title="Total Sales"
          value={monthlyStats.currentMonth.totalSales.toLocaleString()}
          subtitle="This month"
          icon={Car}
          color="#2563eb"
          trend={((monthlyStats.currentMonth.totalSales - monthlyStats.previousMonth.totalSales) / monthlyStats.previousMonth.totalSales * 100).toFixed(1)}
        />
        <StatCard
          title="Revenue"
          value={`$${(monthlyStats.currentMonth.totalRevenue / 1000000).toFixed(2)}M`}
          subtitle="This month"
          icon={DollarSign}
          color="#059669"
          trend={((monthlyStats.currentMonth.totalRevenue - monthlyStats.previousMonth.totalRevenue) / monthlyStats.previousMonth.totalRevenue * 100).toFixed(1)}
        />
        <StatCard
          title="Average Price"
          value={`$${monthlyStats.currentMonth.averagePrice.toLocaleString()}`}
          subtitle="Per vehicle"
          icon={TrendingUp}
          color="#dc2626"
          trend={((monthlyStats.currentMonth.averagePrice - monthlyStats.previousMonth.averagePrice) / monthlyStats.previousMonth.averagePrice * 100).toFixed(1)}
        />
        <StatCard
          title="Conversion Rate"
          value={`${monthlyStats.currentMonth.conversionRate}%`}
          subtitle="Lead to sale"
          icon={Users}
          color="#7c3aed"
          trend={((monthlyStats.currentMonth.conversionRate - monthlyStats.previousMonth.conversionRate) / monthlyStats.previousMonth.conversionRate * 100).toFixed(1)}
        />
      </div>

      <div className="analytics-grid">
        {/* Brand Performance Chart */}
        <div className="analytics-card brand-performance">
          <div className="card-header">
            <h3>Brand Performance</h3>
            <BarChart3 size={20} />
          </div>
          <div className="brand-chart">
            {brandPerformance.map((brand, index) => (
              <div key={brand.brand} className="brand-bar">
                <div className="brand-info">
                  <span className="brand-name">{brand.brand}</span>
                  <span className="brand-stats">
                    {brand.sales} sales • ${(brand.revenue / 1000000).toFixed(1)}M
                  </span>
                </div>
                <div className="bar-container">
                  <div 
                    className="bar-fill" 
                    style={{ 
                      width: `${brand.percentage}%`,
                      backgroundColor: `hsl(${200 + index * 30}, 70%, 50%)`
                    }}
                  ></div>
                  <span className="percentage">{brand.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sales Rep Performance */}
        <div className="analytics-card sales-rep-performance">
          <div className="card-header">
            <h3>Top Sales Representatives</h3>
            <Users size={20} />
          </div>
          <div className="sales-rep-list">
            {salesRepPerformance.map((rep, index) => (
              <div key={rep.id} className="sales-rep-item">
                <div className="rep-rank">#{index + 1}</div>
                <div className="rep-info">
                  <div className="rep-name">{rep.name}</div>
                  <div className="rep-department">{rep.department}</div>
                </div>
                <div className="rep-stats">
                  <div className="rep-sales">{rep.sales} sales</div>
                  <div className="rep-revenue">${(rep.revenue / 1000000).toFixed(1)}M</div>
                </div>
                <div className="rep-metrics">
                  <div className="conversion-rate">{rep.conversion}% conv.</div>
                  <div className="satisfaction">⭐ {rep.customerSatisfaction}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Lead Sources */}
        <div className="analytics-card lead-sources">
          <div className="card-header">
            <h3>Lead Sources</h3>
            <PieChart size={20} />
          </div>
          <div className="lead-sources-chart">
            {leadSourcesData.map((source, index) => (
              <div key={source.source} className="lead-source-item">
                <div className="source-indicator" style={{ backgroundColor: `hsl(${index * 60}, 70%, 50%)` }}></div>
                <div className="source-info">
                  <div className="source-name">{source.source}</div>
                  <div className="source-stats">{source.leads} leads • {source.conversions} conversions</div>
                </div>
                <div className="conversion-rate">{source.rate}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* Inventory Status */}
        <div className="analytics-card inventory-status">
          <div className="card-header">
            <h3>Current Inventory</h3>
            <Car size={20} />
          </div>
          <div className="inventory-grid">
            {realCarsData.map((car) => (
              <div key={car.id} className="inventory-item">
                <div className="car-info">
                  <div className="car-name">{car.brand} {car.model}</div>
                  <div className="car-variant">{car.variant}</div>
                </div>
                <div className="inventory-stats">
                  <div className="stock-level">
                    <span className={`stock-indicator ${car.stockQuantity <= 3 ? 'low' : car.stockQuantity <= 6 ? 'medium' : 'high'}`}>
                      {car.stockQuantity} in stock
                    </span>
                  </div>
                  <div className="sales-data">
                    <span className="monthly-sales">{car.salesThisMonth} sold this month</span>
                    <span className="total-sales">{car.totalSales} total sales</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx={true}>{`
        .analytics-dashboard {
          padding: var(--space-lg);
          background: var(--bg-secondary);
          min-height: 100vh;
        }

        .analytics-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-xl);
        }

        .analytics-header h1 {
          font-size: 2rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0 0 var(--space-xs);
        }

        .analytics-header p {
          color: var(--text-secondary);
          margin: 0;
        }

        .analytics-controls {
          display: flex;
          gap: var(--space-sm);
          align-items: center;
        }

        .filter-select {
          padding: var(--space-sm) var(--space-md);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          background: var(--bg-primary);
        }

        .refresh-btn, .export-btn {
          padding: var(--space-sm) var(--space-md);
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
          background: var(--bg-primary);
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: var(--space-xs);
          transition: all 0.2s ease;
        }

        .refresh-btn:hover, .export-btn:hover {
          background: var(--bg-secondary);
        }

        .spinning {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: var(--space-lg);
          margin-bottom: var(--space-xl);
        }

        .stat-card {
          background: var(--bg-primary);
          border-radius: var(--radius-lg);
          padding: var(--space-lg);
          box-shadow: var(--shadow-sm);
          border: 1px solid var(--border-light);
        }

        .stat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-md);
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-trend {
          font-weight: 600;
          font-size: 0.875rem;
        }

        .stat-value {
          font-size: 2rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0 0 var(--space-xs);
        }

        .stat-title {
          font-weight: 600;
          color: var(--text-primary);
          margin: 0 0 var(--space-xs);
        }

        .stat-subtitle {
          color: var(--text-secondary);
          font-size: 0.875rem;
          margin: 0;
        }

        .analytics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: var(--space-lg);
        }

        .analytics-card {
          background: var(--bg-primary);
          border-radius: var(--radius-lg);
          padding: var(--space-lg);
          box-shadow: var(--shadow-sm);
          border: 1px solid var(--border-light);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-lg);
        }

        .card-header h3 {
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--text-primary);
          margin: 0;
        }

        .brand-chart {
          space-y: var(--space-md);
        }

        .brand-bar {
          margin-bottom: var(--space-md);
        }

        .brand-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-xs);
        }

        .brand-name {
          font-weight: 600;
          color: var(--text-primary);
        }

        .brand-stats {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .bar-container {
          position: relative;
          height: 8px;
          background: var(--bg-secondary);
          border-radius: 4px;
          overflow: hidden;
        }

        .bar-fill {
          height: 100%;
          border-radius: 4px;
          transition: width 0.5s ease;
        }

        .percentage {
          position: absolute;
          right: 8px;
          top: -20px;
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .sales-rep-list {
          space-y: var(--space-md);
        }

        .sales-rep-item {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          padding: var(--space-md);
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
          margin-bottom: var(--space-md);
        }

        .rep-rank {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--brand-primary);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 0.875rem;
        }

        .rep-info {
          flex: 1;
        }

        .rep-name {
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: var(--space-xs);
        }

        .rep-department {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .rep-stats {
          text-align: center;
        }

        .rep-sales {
          font-weight: 600;
          color: var(--text-primary);
        }

        .rep-revenue {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .rep-metrics {
          text-align: right;
        }

        .conversion-rate {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--status-qualified);
        }

        .satisfaction {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .lead-sources-chart {
          space-y: var(--space-md);
        }

        .lead-source-item {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          padding: var(--space-md);
          border-radius: var(--radius-md);
          margin-bottom: var(--space-md);
          border: 1px solid var(--border-light);
        }

        .source-indicator {
          width: 12px;
          height: 12px;
          border-radius: 50%;
        }

        .source-info {
          flex: 1;
        }

        .source-name {
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: var(--space-xs);
        }

        .source-stats {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .inventory-grid {
          max-height: 400px;
          overflow-y: auto;
        }

        .inventory-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-md);
          border-bottom: 1px solid var(--border-light);
        }

        .inventory-item:last-child {
          border-bottom: none;
        }

        .car-name {
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: var(--space-xs);
        }

        .car-variant {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .inventory-stats {
          text-align: right;
        }

        .stock-indicator {
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .stock-indicator.low {
          background: #fef2f2;
          color: #dc2626;
        }

        .stock-indicator.medium {
          background: #fef3c7;
          color: #d97706;
        }

        .stock-indicator.high {
          background: #f0fdf4;
          color: #16a34a;
        }

        .monthly-sales, .total-sales {
          display: block;
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-top: var(--space-xs);
        }

        @media (max-width: 768px) {
          .analytics-header {
            flex-direction: column;
            gap: var(--space-md);
          }

          .analytics-grid {
            grid-template-columns: 1fr;
          }

          .sales-rep-item {
            flex-direction: column;
            text-align: center;
            gap: var(--space-sm);
          }

          .rep-metrics {
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
};

export default AnalyticsDashboard;
