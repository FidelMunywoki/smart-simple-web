import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getOrders, getAnalytics } from '../services/api';


// ✅ Dashboard with auth guard, analytics, and recent orders
function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // ✅ Auth guard
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchOrders();
    fetchAnalytics();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await getOrders();
      setOrders(res.data.slice(0, 5));
    } catch (err) {
      console.error('Failed to fetch orders', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await getAnalytics();
      setAnalytics(res.data);
    } catch (err) {
      console.error('Failed to fetch analytics', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>;
  }

  return (
    <div className="dashboard">
      <div className="navbar">
        <div className="logo">
          <div className="logo-icon">SS</div>
          <div className="logo-text">
            Smart Simple
            <span>Quality Inspection System</span>
          </div>
        </div>
        <div className="nav-links">
          {/* ✅ Use Link instead of <a href> */}
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/orders">Orders</Link>
          <Link to="/inspections/record">Record Inspection</Link>
          <Link to="/reports">Reports</Link>
          <Link to="/analytics">Analytics</Link>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Batches</h3>
          <div className="value">{analytics?.totalBatches || 0}</div>
        </div>
        <div className="stat-card">
          <h3>Pass Rate</h3>
          <div className="value">{analytics?.passRate || 0}%</div>
        </div>
        <div className="stat-card">
          <h3>Pending Orders</h3>
          <div className="value">{orders.filter(o => o.status === 'pending').length}</div>
        </div>
      </div>

      <div className="quick-actions">
        <button onClick={() => navigate('/inspections/record')}>📝 Record Inspection</button>
        <button onClick={() => navigate('/orders')}>📋 View Orders</button>
        <button onClick={() => navigate('/reports')}>📄 Generate Report</button>
      </div>

      <div className="orders-table">
        <h3 style={{ padding: '15px' }}>Recent Orders</h3>
        <table>
          <thead>
            <tr>
              <th>Order #</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>
                  No orders found
                </td>
              </tr>
            ) : (
              orders.map(order => (
                <tr key={order._id}>
                  <td>{order.orderNumber}</td>
                  <td>{order.customerName}</td>
                  <td>{order.productType}</td>
                  <td>
                    <span className={`status-badge status-${order.status}`}>
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;