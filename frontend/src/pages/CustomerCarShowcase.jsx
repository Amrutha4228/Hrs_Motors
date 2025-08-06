import React, { useState, useEffect } from 'react';
import { 
  Car, 
  Eye, 
  ShoppingBag, 
  Star, 
  Fuel, 
  Settings, 
  Users, 
  Calendar,
  DollarSign,
  Heart,
  Share2,
  Phone,
  Mail,
  CheckCircle,
  Info,
  X,
  ArrowRight
} from 'lucide-react';
import { realCarsData, realCustomersData } from '../data/realData';
import { useAuth } from '../context/AuthContext';
import { requestAPI } from '../services/requestAPI';

const CustomerCarShowcase = () => {
  const [selectedCar, setSelectedCar] = useState(null);
  const [activeTab, setActiveTab] = useState('available');
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [purchasedCars, setPurchasedCars] = useState([]);
  const [showCarDetails, setShowCarDetails] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    // Get customer data and purchase history
    const customerData = realCustomersData.find(c => c.email === user?.email);
    if (customerData) {
      setPurchasedCars(customerData.purchaseHistory || []);
    }

    // Simulate recently viewed cars (would come from user interaction data)
    const viewed = realCarsData.slice(2, 5).map(car => ({
      ...car,
      viewedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
    }));
    setRecentlyViewed(viewed);
  }, [user]);

  const handleCarClick = (car) => {
    setSelectedCar(car);
    setShowCarDetails(true);
    
    // Add to recently viewed if not already there
    if (!recentlyViewed.find(c => c.id === car.id)) {
      const newViewed = {
        ...car,
        viewedAt: new Date().toISOString()
      };
      setRecentlyViewed(prev => [newViewed, ...prev.slice(0, 4)]);
    }
  };

  const handleSendRequest = async (car, requestType) => {
    // Check if user is authenticated
    if (!user) {
      alert('Please log in to send a request. You will be redirected to the login page.');
      window.location.href = '/login';
      return;
    }

    const requestMessages = {
      'information': `I'm interested in learning more about the ${car.brand} ${car.model}. Could you provide detailed information about features, specifications, and availability?`,
      'test-drive': `I would like to schedule a test drive for the ${car.brand} ${car.model}. Please let me know available times this week.`,
      'pricing': `Could you provide detailed pricing information for the ${car.brand} ${car.model}, including financing options and any current promotions?`
    };

    try {
      // Send real request to backend
      const requestData = {
        carModel: `${car.brand} ${car.model}`,
        carBrand: car.brand,
        carId: car.id?.toString(),
        requestType: requestType,
        message: requestMessages[requestType],
        priority: requestType === 'test-drive' ? 'high' : 'medium',
        carDetails: {
          price: car.price,
          year: car.year,
          color: car.color,
          variant: car.variant
        }
      };

      const response = await requestAPI.createRequest(requestData);
      
      alert(`Your ${requestType.replace('-', ' ')} request has been sent to our sales team! Request ID: ${response.request._id}. You will receive a response within 24 hours.`);
      setShowCarDetails(false);
    } catch (error) {
      console.error('Error sending request:', error);
      
      // Handle specific authentication errors
      if (error.message.includes('Not authorized') || error.message.includes('token')) {
        alert('Your session has expired. Please log in again to send requests.');
        window.location.href = '/login';
      } else {
        alert(`Failed to send request: ${error.message}. Please try again.`);
      }
    }
  };

  const getAvailableCars = () => {
    return realCarsData.filter(car => car.status === 'Available');
  };

  const CarCard = ({ car, type = 'available' }) => (
    <div 
      className="car-card"
      onClick={() => handleCarClick(car)}
    >
      <div className="car-image-placeholder">
        <Car size={48} />
        <div className="car-badge">
          {type === 'purchased' && <CheckCircle size={16} />}
          {type === 'viewed' && <Eye size={16} />}
          {type === 'available' && <Star size={16} />}
        </div>
      </div>
      
      <div className="car-info">
        <h3 className="car-title">{car.brand} {car.model}</h3>
        <p className="car-variant">{car.variant}</p>
        <div className="car-price">${car.price?.toLocaleString() || car.amount?.toLocaleString()}</div>
        
        <div className="car-features">
          <div className="feature-item">
            <Fuel size={14} />
            <span>{car.fuelType}</span>
          </div>
          <div className="feature-item">
            <Settings size={14} />
            <span>{car.transmission}</span>
          </div>
          <div className="feature-item">
            <Calendar size={14} />
            <span>{car.year}</span>
          </div>
        </div>

        {type === 'purchased' && car.purchaseDate && (
          <div className="purchase-info">
            <small>Purchased on {new Date(car.purchaseDate).toLocaleDateString()}</small>
          </div>
        )}

        {type === 'viewed' && car.viewedAt && (
          <div className="viewed-info">
            <small>Viewed {new Date(car.viewedAt).toLocaleDateString()}</small>
          </div>
        )}

        <button className="view-details-btn">
          View Details
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );

  const CarDetailsModal = ({ car, onClose }) => (
    <div className="modal-overlay" onClick={onClose}>
      <div className="car-details-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="car-title-section">
            <h2>{car.brand} {car.model}</h2>
            <p>{car.variant} • {car.year}</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="modal-content">
          <div className="car-image-large">
            <Car size={120} />
            <div className="car-color-indicator" style={{ backgroundColor: car.color }}>
              {car.color}
            </div>
          </div>

          <div className="car-details-grid">
            {/* Pricing Section */}
            <div className="detail-section">
              <h3>Pricing</h3>
              <div className="price-display">
                <span className="main-price">${car.price?.toLocaleString()}</span>
                <div className="price-actions">
                  <button className="btn-primary">
                    <DollarSign size={16} />
                    Request Quote
                  </button>
                  <button className="btn-secondary">
                    <Phone size={16} />
                    Call Sales
                  </button>
                </div>
              </div>
            </div>

            {/* Key Specifications */}
            <div className="detail-section">
              <h3>Key Specifications</h3>
              <div className="specs-grid">
                <div className="spec-item">
                  <Fuel size={16} />
                  <div>
                    <strong>Fuel Type</strong>
                    <span>{car.fuelType}</span>
                  </div>
                </div>
                <div className="spec-item">
                  <Settings size={16} />
                  <div>
                    <strong>Transmission</strong>
                    <span>{car.transmission}</span>
                  </div>
                </div>
                <div className="spec-item">
                  <Users size={16} />
                  <div>
                    <strong>Seating</strong>
                    <span>{car.specifications?.seating || 5} passengers</span>
                  </div>
                </div>
                <div className="spec-item">
                  <Car size={16} />
                  <div>
                    <strong>Mileage</strong>
                    <span>{car.mileage}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Engine & Performance */}
            {car.specifications && (
              <div className="detail-section">
                <h3>Engine & Performance</h3>
                <div className="performance-grid">
                  <div className="perf-item">
                    <strong>Engine:</strong> {car.specifications.engine || car.specifications.motor}
                  </div>
                  <div className="perf-item">
                    <strong>Horsepower:</strong> {car.specifications.horsepower} HP
                  </div>
                  <div className="perf-item">
                    <strong>Torque:</strong> {car.specifications.torque}
                  </div>
                  {car.specifications.towing && (
                    <div className="perf-item">
                      <strong>Towing Capacity:</strong> {car.specifications.towing}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Features */}
            <div className="detail-section features-section">
              <h3>Features & Equipment</h3>
              <div className="features-list">
                {car.features?.map((feature, index) => (
                  <div key={index} className="feature-tag">
                    <CheckCircle size={14} />
                    {feature}
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="detail-section description-section">
              <h3>About This Vehicle</h3>
              <p>{car.description}</p>
              {car.specifications?.safety && (
                <div className="safety-rating">
                  <Star size={16} />
                  <strong>Safety Rating:</strong> {car.specifications.safety}
                </div>
              )}
            </div>

            {/* Availability */}
            <div className="detail-section availability-section">
              <h3>Availability</h3>
              <div className="availability-info">
                <div className={`stock-status ${car.stockQuantity > 3 ? 'in-stock' : 'low-stock'}`}>
                  <div className="status-indicator"></div>
                  {car.stockQuantity > 3 ? 'In Stock' : 'Low Stock'} 
                  ({car.stockQuantity} available)
                </div>
                <div className="sales-info">
                  <small>{car.salesThisMonth} sold this month</small>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button className="btn-secondary">
              <Heart size={16} />
              Save to Favorites
            </button>
            <button className="btn-secondary">
              <Share2 size={16} />
              Share
            </button>
            <button 
              className={`btn-primary ${!user ? 'disabled' : ''}`}
              onClick={() => handleSendRequest(car, 'information')}
              disabled={!user}
              title={!user ? 'Please log in to send requests' : 'Request information about this car'}
            >
              <Mail size={16} />
              {user ? 'Request Information' : 'Login to Request Info'}
            </button>
            <button 
              className={`btn-primary ${!user ? 'disabled' : ''}`}
              onClick={() => handleSendRequest(car, 'test-drive')}
              disabled={!user}
              title={!user ? 'Please log in to schedule test drives' : 'Schedule a test drive'}
            >
              <Phone size={16} />
              {user ? 'Schedule Test Drive' : 'Login for Test Drive'}
            </button>
            <button 
              className={`btn-primary primary ${!user ? 'disabled' : ''}`}
              onClick={() => handleSendRequest(car, 'pricing')}
              disabled={!user}
              title={!user ? 'Please log in to get pricing' : 'Get pricing information'}
            >
              <DollarSign size={16} />
              {user ? 'Get Pricing' : 'Login for Pricing'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="customer-car-showcase">
      <div className="showcase-header">
        <h1>Your Car Journey</h1>
        <p>Discover new vehicles, revisit your interests, and manage your purchases</p>
        {!user && (
          <div className="auth-notice">
            <div className="notice-content">
              <Info size={20} />
              <span>Please <a href="/login" className="login-link">log in</a> to send requests and save your preferences</span>
            </div>
          </div>
        )}
      </div>

      <div className="showcase-tabs">
        <button 
          className={`tab-button ${activeTab === 'available' ? 'active' : ''}`}
          onClick={() => setActiveTab('available')}
        >
          <Car size={20} />
          New Cars Available ({getAvailableCars().length})
        </button>
        <button 
          className={`tab-button ${activeTab === 'viewed' ? 'active' : ''}`}
          onClick={() => setActiveTab('viewed')}
        >
          <Eye size={20} />
          Recently Viewed ({recentlyViewed.length})
        </button>
        <button 
          className={`tab-button ${activeTab === 'purchased' ? 'active' : ''}`}
          onClick={() => setActiveTab('purchased')}
        >
          <ShoppingBag size={20} />
          My Purchases ({purchasedCars.length})
        </button>
      </div>

      <div className="showcase-content">
        {activeTab === 'available' && (
          <div className="cars-section">
            <div className="section-header">
              <h2>New Cars Available</h2>
              <p>Discover our latest inventory of premium vehicles</p>
            </div>
            <div className="cars-grid">
              {getAvailableCars().map(car => (
                <CarCard key={car.id} car={car} type="available" />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'viewed' && (
          <div className="cars-section">
            <div className="section-header">
              <h2>Recently Viewed</h2>
              <p>Continue exploring vehicles you've shown interest in</p>
            </div>
            {recentlyViewed.length === 0 ? (
              <div className="empty-state">
                <Eye size={48} />
                <h3>No Recently Viewed Cars</h3>
                <p>Start browsing our available cars to see them here</p>
                <button 
                  className="btn-primary"
                  onClick={() => setActiveTab('available')}
                >
                  Browse Available Cars
                </button>
              </div>
            ) : (
              <div className="cars-grid">
                {recentlyViewed.map(car => (
                  <CarCard key={car.id} car={car} type="viewed" />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'purchased' && (
          <div className="cars-section">
            <div className="section-header">
              <h2>My Purchased Vehicles</h2>
              <p>Your vehicle purchase history and details</p>
            </div>
            {purchasedCars.length === 0 ? (
              <div className="empty-state">
                <ShoppingBag size={48} />
                <h3>No Purchases Yet</h3>
                <p>When you purchase a vehicle, it will appear here</p>
                <button 
                  className="btn-primary"
                  onClick={() => setActiveTab('available')}
                >
                  Browse Available Cars
                </button>
              </div>
            ) : (
              <div className="cars-grid">
                {purchasedCars.map(purchase => {
                  const carData = realCarsData.find(c => c.id === purchase.carId) || {};
                  return (
                    <CarCard 
                      key={purchase.id} 
                      car={{
                        ...carData,
                        ...purchase,
                        brand: purchase.carModel?.split(' ')[0] || carData.brand,
                        model: purchase.carModel?.split(' ').slice(1).join(' ') || carData.model
                      }} 
                      type="purchased" 
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {showCarDetails && selectedCar && (
        <CarDetailsModal 
          car={selectedCar} 
          onClose={() => setShowCarDetails(false)} 
        />
      )}

      <style jsx={true}>{`
        .customer-car-showcase {
          padding: var(--space-lg);
          background: var(--bg-secondary);
          min-height: 100vh;
        }

        .showcase-header {
          text-align: center;
          margin-bottom: var(--space-xl);
        }

        .showcase-header h1 {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0 0 var(--space-sm);
        }

        .showcase-header p {
          font-size: 1.125rem;
          color: var(--text-secondary);
          margin: 0;
        }

        .auth-notice {
          margin-top: var(--space-md);
          padding: var(--space-md);
          background: linear-gradient(135deg, #fef3c7, #fde68a);
          border: 1px solid #f59e0b;
          border-radius: var(--border-radius);
          max-width: 500px;
          margin-left: auto;
          margin-right: auto;
        }

        .notice-content {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          color: #92400e;
          font-weight: 500;
        }

        .login-link {
          color: #1d4ed8;
          text-decoration: none;
          font-weight: 600;
        }

        .login-link:hover {
          text-decoration: underline;
        }

        .showcase-tabs {
          display: flex;
          gap: var(--space-md);
          margin-bottom: var(--space-xl);
          border-bottom: 2px solid var(--border-light);
          justify-content: center;
        }

        .tab-button {
          padding: var(--space-md) var(--space-lg);
          border: none;
          background: none;
          color: var(--text-secondary);
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          cursor: pointer;
          border-bottom: 3px solid transparent;
          transition: all 0.3s ease;
        }

        .tab-button:hover {
          color: var(--text-primary);
          background: var(--bg-primary);
        }

        .tab-button.active {
          color: var(--brand-primary);
          border-bottom-color: var(--brand-primary);
          background: var(--bg-primary);
        }

        .cars-section {
          max-width: 1200px;
          margin: 0 auto;
        }

        .section-header {
          text-align: center;
          margin-bottom: var(--space-xl);
        }

        .section-header h2 {
          font-size: 2rem;
          font-weight: 600;
          color: var(--text-primary);
          margin: 0 0 var(--space-sm);
        }

        .section-header p {
          color: var(--text-secondary);
          margin: 0;
        }

        .cars-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: var(--space-xl);
        }

        .car-card {
          background: var(--bg-primary);
          border-radius: var(--radius-lg);
          padding: var(--space-lg);
          box-shadow: var(--shadow-sm);
          border: 1px solid var(--border-light);
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
        }

        .car-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-lg);
          border-color: var(--brand-primary);
        }

        .car-image-placeholder {
          width: 100%;
          height: 180px;
          background: linear-gradient(135deg, #f8fafc, #e2e8f0);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: var(--space-lg);
          position: relative;
          color: var(--text-muted);
        }

        .car-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 32px;
          height: 32px;
          background: var(--brand-primary);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .car-info {
          text-align: center;
        }

        .car-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0 0 var(--space-xs);
        }

        .car-variant {
          color: var(--text-secondary);
          margin: 0 0 var(--space-md);
        }

        .car-price {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--brand-primary);
          margin: 0 0 var(--space-lg);
        }

        .car-features {
          display: flex;
          justify-content: center;
          gap: var(--space-md);
          margin-bottom: var(--space-md);
          flex-wrap: wrap;
        }

        .feature-item {
          display: flex;
          align-items: center;
          gap: var(--space-xs);
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .purchase-info, .viewed-info {
          margin: var(--space-md) 0;
          padding: var(--space-sm);
          background: var(--bg-secondary);
          border-radius: var(--radius-sm);
        }

        .purchase-info small, .viewed-info small {
          color: var(--text-secondary);
          font-weight: 500;
        }

        .view-details-btn {
          width: 100%;
          padding: var(--space-md);
          background: var(--brand-primary);
          color: white;
          border: none;
          border-radius: var(--radius-md);
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-sm);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .view-details-btn:hover {
          background: var(--brand-primary-dark);
          transform: translateY(-1px);
        }

        .empty-state {
          text-align: center;
          padding: var(--space-xl) var(--space-lg);
          color: var(--text-muted);
        }

        .empty-state h3 {
          margin: var(--space-lg) 0 var(--space-md);
          color: var(--text-primary);
        }

        .empty-state p {
          margin-bottom: var(--space-lg);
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

        .car-details-modal {
          background: var(--bg-primary);
          border-radius: var(--radius-lg);
          width: 100%;
          max-width: 900px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-lg);
          border-bottom: 1px solid var(--border-light);
        }

        .car-title-section h2 {
          font-size: 1.875rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0;
        }

        .car-title-section p {
          color: var(--text-secondary);
          margin: var(--space-xs) 0 0;
        }

        .close-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--text-muted);
          padding: var(--space-sm);
        }

        .modal-content {
          padding: var(--space-lg);
        }

        .car-image-large {
          text-align: center;
          margin-bottom: var(--space-xl);
          position: relative;
        }

        .car-image-large {
          padding: var(--space-xl);
          background: linear-gradient(135deg, #f8fafc, #e2e8f0);
          border-radius: var(--radius-lg);
          color: var(--text-muted);
        }

        .car-color-indicator {
          position: absolute;
          bottom: 12px;
          right: 12px;
          padding: var(--space-xs) var(--space-sm);
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          font-weight: 600;
          color: white;
          text-shadow: 0 1px 2px rgba(0,0,0,0.5);
        }

        .car-details-grid {
          display: grid;
          gap: var(--space-xl);
        }

        .detail-section h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--text-primary);
          margin: 0 0 var(--space-md);
        }

        .price-display {
          text-align: center;
          padding: var(--space-lg);
          background: var(--bg-secondary);
          border-radius: var(--radius-lg);
        }

        .main-price {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--brand-primary);
          display: block;
          margin-bottom: var(--space-lg);
        }

        .price-actions {
          display: flex;
          gap: var(--space-md);
          justify-content: center;
        }

        .specs-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: var(--space-md);
        }

        .spec-item {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          padding: var(--space-md);
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
        }

        .spec-item div {
          display: flex;
          flex-direction: column;
        }

        .spec-item strong {
          font-size: 0.875rem;
          color: var(--text-secondary);
          margin-bottom: var(--space-xs);
        }

        .spec-item span {
          font-weight: 600;
          color: var(--text-primary);
        }

        .performance-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: var(--space-md);
        }

        .perf-item {
          padding: var(--space-md);
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
        }

        .features-list {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: var(--space-sm);
        }

        .feature-tag {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          padding: var(--space-sm) var(--space-md);
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
          font-size: 0.875rem;
          color: var(--text-primary);
        }

        .description-section p {
          line-height: 1.6;
          color: var(--text-secondary);
          margin-bottom: var(--space-md);
        }

        .safety-rating {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          color: var(--text-primary);
        }

        .availability-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-md);
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
        }

        .stock-status {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          font-weight: 600;
        }

        .stock-status.in-stock {
          color: var(--status-qualified);
        }

        .stock-status.low-stock {
          color: var(--status-not-interested);
        }

        .status-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .stock-status.in-stock .status-indicator {
          background: var(--status-qualified);
        }

        .stock-status.low-stock .status-indicator {
          background: var(--status-not-interested);
        }

        .modal-actions {
          display: flex;
          gap: var(--space-md);
          padding: var(--space-lg);
          border-top: 1px solid var(--border-light);
          justify-content: center;
          flex-wrap: wrap;
        }

        .btn-primary, .btn-secondary {
          padding: var(--space-md) var(--space-lg);
          border-radius: var(--radius-md);
          border: none;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-primary {
          background: var(--brand-primary);
          color: white;
        }

        .btn-primary.primary {
          background: var(--status-qualified);
        }

        .btn-secondary {
          background: var(--bg-secondary);
          color: var(--text-secondary);
          border: 1px solid var(--border-light);
        }

        .btn-primary:hover, .btn-secondary:hover {
          transform: translateY(-1px);
          box-shadow: var(--shadow-md);
        }

        .btn-primary.disabled, .btn-secondary.disabled {
          background: var(--gray-300);
          color: var(--gray-500);
          cursor: not-allowed;
          opacity: 0.6;
        }

        .btn-primary.disabled:hover, .btn-secondary.disabled:hover {
          transform: none;
          box-shadow: none;
          background: var(--gray-300);
        }

        @media (max-width: 768px) {
          .showcase-tabs {
            flex-direction: column;
          }

          .cars-grid {
            grid-template-columns: 1fr;
          }

          .car-features {
            flex-direction: column;
            gap: var(--space-sm);
          }

          .modal-actions {
            flex-direction: column;
          }

          .price-actions {
            flex-direction: column;
          }

          .specs-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default CustomerCarShowcase;
