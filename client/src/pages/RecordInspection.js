import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOrders, recordInspection } from '../services/api';

function RecordInspection() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [defects, setDefects] = useState([{ type: 'stain', count: 1, severity: 'minor' }]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await getOrders();
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to fetch orders', err);
    }
  };

  const addDefectRow = () => {
    setDefects([...defects, { type: 'stain', count: 1, severity: 'minor' }]);
  };

  const removeDefectRow = (index) => {
    setDefects(defects.filter((_, i) => i !== index));
  };

  const updateDefect = (index, field, value) => {
    const updated = [...defects];
    updated[index][field] = value;
    setDefects(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    const selectedOrderObj = orders.find(o => o._id === selectedOrder);
    
    try {
      await recordInspection({
        orderId: selectedOrder,
        batchNumber: batchNumber || selectedOrderObj?.batchNumber,
        defects: defects.filter(d => d.count > 0),
        notes
      });
      alert('Inspection recorded successfully!');
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to record inspection');
    } finally {
      setSubmitting(false);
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
        <h2>Record New Inspection</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Order *</label>
            <select value={selectedOrder} onChange={(e) => setSelectedOrder(e.target.value)} required>
              <option value="">Select an order...</option>
              {orders.map(order => (
                <option key={order._id} value={order._id}>
                  {order.orderNumber} - {order.customerName} - {order.productType}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Batch Number</label>
            <input type="text" value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} placeholder="Auto-generated if empty" />
          </div>

          <div className="form-group">
            <label>Defects</label>
            {defects.map((defect, index) => (
              <div key={index} className="defect-row">
                <select value={defect.type} onChange={(e) => updateDefect(index, 'type', e.target.value)}>
                  <option value="stain">Stain</option>
                  <option value="hole">Hole</option>
                  <option value="weaving_error">Weaving Error</option>
                  <option value="colour_variation">Colour Variation</option>
                  <option value="oil_mark">Oil Mark</option>
                  <option value="selvage_issue">Selvage Issue</option>
                </select>
                <input type="number" value={defect.count} onChange={(e) => updateDefect(index, 'count', parseInt(e.target.value))} min="0" />
                <select value={defect.severity} onChange={(e) => updateDefect(index, 'severity', e.target.value)}>
                  <option value="minor">Minor</option>
                  <option value="major">Major</option>
                  <option value="critical">Critical</option>
                </select>
                <button type="button" class="remove-defect-btn" onClick={() => removeDefectRow(index)}>✗</button>
              </div>
            ))}
            <button type="button" class="add-defect-btn" onClick={addDefectRow}>+ Add Defect</button>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)}></textarea>
          </div>

          <button type="submit" className="submit-btn" disabled={submitting}>
            {submitting ? 'Saving...' : 'Submit Inspection'}
          </button>
          <button type="button" className="cancel-btn" onClick={() => navigate('/dashboard')}>Cancel</button>
        </form>
      </div>
    </div>
  );
}

export default RecordInspection;


