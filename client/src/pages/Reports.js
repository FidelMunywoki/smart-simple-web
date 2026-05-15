import React, { useState, useEffect } from 'react';
import { getOrders, getInspections } from '../services/api';
import { generateInspectionReport } from '../utils/pdfGenerator';

function Reports() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState('');
  const [inspections, setInspections] = useState([]);
  const [selectedInspection, setSelectedInspection] = useState('');
  const [generating, setGenerating] = useState(false);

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

  const fetchInspections = async (orderId) => {
    if (!orderId) return;
    try {
      const res = await getInspections(orderId);
      setInspections(res.data);
    } catch (err) {
      console.error('Failed to fetch inspections', err);
    }
  };

  const handleOrderChange = (orderId) => {
    setSelectedOrder(orderId);
    setSelectedInspection('');
    fetchInspections(orderId);
  };

  const handleGenerateReport = async () => {
    if (!selectedInspection) {
      alert('Please select an inspection');
      return;
    }
    
    setGenerating(true);
    try {
      const inspection = inspections.find(i => i._id === selectedInspection);
      const order = orders.find(o => o._id === selectedOrder);
      await generateInspectionReport(inspection, order, {});
    } catch (err) {
      console.error('Failed to generate report:', err);
      alert('Failed to generate report');
    } finally {
      setGenerating(false);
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
        <h2>Generate Inspection Report</h2>
        
        <div className="form-group">
          <label>Select Order</label>
          <select value={selectedOrder} onChange={(e) => handleOrderChange(e.target.value)}>
            <option value="">Select an order...</option>
            {orders.map(order => (
              <option key={order._id} value={order._id}>
                {order.orderNumber} - {order.customerName}
              </option>
            ))}
          </select>
        </div>

        {inspections.length > 0 && (
          <div className="form-group">
            <label>Select Inspection</label>
            <select value={selectedInspection} onChange={(e) => setSelectedInspection(e.target.value)}>
              <option value="">Select an inspection...</option>
              {inspections.map(inspection => (
                <option key={inspection._id} value={inspection._id}>
                  {new Date(inspection.inspectionDate).toLocaleDateString()} - 
                  {inspection.passFail ? ' PASS' : ' FAIL'} - 
                  {inspection.totalDefects} defects
                </option>
              ))}
            </select>
          </div>
        )}

        {inspections.length === 0 && selectedOrder && (
          <p>No inspections found. Please record an inspection first.</p>
        )}

        <button className="generate-pdf" onClick={handleGenerateReport} disabled={!selectedInspection || generating}>
          {generating ? 'Generating PDF...' : '📄 Generate PDF Report'}
        </button>
      </div>
    </div>
  );
}

export default Reports;
