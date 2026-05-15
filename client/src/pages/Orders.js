import React, { useState, useEffect } from 'react';
import { getOrders, createOrder, updateOrderStatus, deleteOrder } from '../services/api';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [formData, setFormData] = useState({
    orderNumber: '',
    customerName: '',
    productType: '',
    quantityMetres: '',
    status: 'pending'
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await getOrders();
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to fetch orders', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingOrder) {
        await updateOrderStatus(editingOrder._id, formData.status);
        alert('Order updated successfully');
      } else {
        await createOrder(formData);
        alert('Order created successfully');
      }
      setShowModal(false);
      setEditingOrder(null);
      setFormData({ orderNumber: '', customerName: '', productType: '', quantityMetres: '', status: 'pending' });
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save order');
    }
  };

  const handleEdit = (order) => {
    setEditingOrder(order);
    setFormData({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      productType: order.productType,
      quantityMetres: order.quantityMetres,
      status: order.status
    });
    setShowModal(true);
  };

  const handleDelete = async (orderId) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      try {
        await deleteOrder(orderId);
        alert('Order deleted successfully');
        fetchOrders();
      } catch (err) {
        alert('Failed to delete order');
      }
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return '#f59e0b';
      case 'inspected': return '#10b981';
      case 'shipped': return '#2563EB';
      default: return '#6b7280';
    }
  };

  return (
    <div className="dashboard">
      <div className="navbar">
        <h1>Smart Simple</h1>
        <div className="nav-links">
          <a href="/dashboard">Dashboard</a>
          <a href="/orders">Orders</a>
          <a href="/inspections/record">Record Inspection</a>
          <a href="/reports">Reports</a>
          <a href="/analytics">Analytics</a>
        </div>
      </div>

      <div className="form-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Order Management</h2>
          <button 
            onClick={() => { setEditingOrder(null); setFormData({ orderNumber: '', customerName: '', productType: '', quantityMetres: '', status: 'pending' }); setShowModal(true); }}
            style={{ backgroundColor: '#2563EB', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
          >
            + Create New Order
          </button>
        </div>

        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <p>No orders found. Click "Create New Order" to get started.</p>
        ) : (
          <div className="orders-table">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Order #</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Customer</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Product</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Batch #</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Quantity (m)</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order._id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px' }}>{order.orderNumber}</td>
                    <td style={{ padding: '12px' }}>{order.customerName}</td>
                    <td style={{ padding: '12px' }}>{order.productType}</td>
                    <td style={{ padding: '12px' }}>{order.batchNumber || 'Auto-generated'}</td>
                    <td style={{ padding: '12px' }}>{order.quantityMetres}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ 
                        backgroundColor: getStatusColor(order.status), 
                        color: 'white', 
                        padding: '4px 8px', 
                        borderRadius: '4px',
                        fontSize: '12px'
                      }}>
                        {order.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <button 
                        onClick={() => handleEdit(order)}
                        style={{ marginRight: '8px', padding: '4px 12px', cursor: 'pointer', backgroundColor: '#2563EB', color: 'white', border: 'none', borderRadius: '4px' }}
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(order._id)}
                        style={{ padding: '4px 12px', cursor: 'pointer', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '30px',
            borderRadius: '12px',
            width: '500px',
            maxWidth: '90%'
          }}>
            <h2>{editingOrder ? 'Edit Order' : 'Create New Order'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Order Number *</label>
                <input
                  type="text"
                  name="orderNumber"
                  value={formData.orderNumber}
                  onChange={handleInputChange}
                  required
                  disabled={editingOrder}
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                />
              </div>
              <div className="form-group">
                <label>Customer Name *</label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleInputChange}
                  required
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                />
              </div>
              <div className="form-group">
                <label>Product Type *</label>
                <input
                  type="text"
                  name="productType"
                  value={formData.productType}
                  onChange={handleInputChange}
                  required
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                />
              </div>
              <div className="form-group">
                <label>Quantity (metres)</label>
                <input
                  type="number"
                  name="quantityMetres"
                  value={formData.quantityMetres}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                />
              </div>
              {editingOrder && (
                <div className="form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                  >
                    <option value="pending">Pending</option>
                    <option value="inspected">Inspected</option>
                    <option value="shipped">Shipped</option>
                  </select>
                </div>
              )}
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" style={{ backgroundColor: '#10b981', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                  {editingOrder ? 'Update' : 'Create'}
                </button>
                <button type="button" onClick={() => { setShowModal(false); setEditingOrder(null); }} style={{ backgroundColor: '#6b7280', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;
