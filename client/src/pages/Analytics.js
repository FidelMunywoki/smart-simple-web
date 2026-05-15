import React, { useState, useEffect } from 'react';
import { getAnalytics } from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState(30);

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await getAnalytics(period);
      setAnalytics(res.data);
    } catch (err) {
      console.error('Failed to fetch analytics', err);
    } finally {
      setLoading(false);
    }
  };

  // Defect Frequency Bar Chart Data
  const barChartData = {
    labels: analytics?.defectFrequency ? Object.keys(analytics.defectFrequency).map(d => 
      d.replace('_', ' ').toUpperCase()
    ) : [],
    datasets: [
      {
        label: 'Number of Defects',
        data: analytics?.defectFrequency ? Object.values(analytics.defectFrequency) : [],
        backgroundColor: 'rgba(15, 59, 92, 0.8)',
        borderColor: '#0F3B5C',
        borderWidth: 2,
        borderRadius: 8,
        barPercentage: 0.7,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { size: 12, weight: '500' },
          color: '#334155',
        },
      },
      title: {
        display: true,
        text: 'Defect Distribution by Type',
        font: { size: 14, weight: '600' },
        color: '#1E293B',
      },
      tooltip: {
        backgroundColor: '#0F3B5C',
        titleColor: 'white',
        bodyColor: '#E2E8F0',
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#E2E8F0', drawBorder: true },
        title: {
          display: true,
          text: 'Number of Defects',
          color: '#64748B',
          font: { size: 11 },
        },
      },
      x: {
        grid: { display: false },
        title: {
          display: true,
          text: 'Defect Type',
          color: '#64748B',
          font: { size: 11 },
        },
      },
    },
  };

  // Weekly Pass Rate Line Chart (mock data - in production, this would come from API)
  const lineChartData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [
      {
        label: 'Pass Rate (%)',
        data: [82, 85, 79, analytics?.passRate || 87],
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        borderWidth: 3,
        pointBackgroundColor: '#10B981',
        pointBorderColor: 'white',
        pointRadius: 6,
        pointHoverRadius: 8,
        fill: true,
        tension: 0.3,
      },
    ],
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { size: 12, weight: '500' },
          color: '#334155',
        },
      },
      title: {
        display: true,
        text: 'Quality Pass Rate Trend (Last 4 Weeks)',
        font: { size: 14, weight: '600' },
        color: '#1E293B',
      },
      tooltip: {
        callbacks: {
          label: (context) => `${context.raw}% Pass Rate`,
        },
      },
    },
    scales: {
      y: {
        min: 60,
        max: 100,
        grid: { color: '#E2E8F0' },
        title: {
          display: true,
          text: 'Pass Rate (%)',
          color: '#64748B',
        },
        ticks: {
          callback: (value) => `${value}%`,
        },
      },
      x: {
        grid: { display: false },
        title: {
          display: true,
          text: 'Week',
          color: '#64748B',
        },
      },
    },
  };

  // Pass/Fail Doughnut Chart
  const doughnutData = {
    labels: ['Passed', 'Failed'],
    datasets: [
      {
        data: [
          analytics?.passedBatches || 0,
          (analytics?.totalBatches || 0) - (analytics?.passedBatches || 0),
        ],
        backgroundColor: ['#10B981', '#EF4444'],
        borderColor: 'white',
        borderWidth: 3,
        hoverOffset: 10,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { size: 12, weight: '500' },
          usePointStyle: true,
          pointStyle: 'circle',
        },
      },
      title: {
        display: true,
        text: 'Overall Pass / Fail Ratio',
        font: { size: 14, weight: '600' },
        color: '#1E293B',
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const total = analytics?.totalBatches || 1;
            const percentage = ((context.raw / total) * 100).toFixed(1);
            return `${context.label}: ${context.raw} batches (${percentage}%)`;
          },
        },
      },
    },
  };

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
          <a href="/dashboard">Dashboard</a>
          <a href="/orders">Orders</a>
          <a href="/inspections/record">Record Inspection</a>
          <a href="/reports">Reports</a>
          <a href="/analytics">Analytics</a>
        </div>
      </div>

      <div style={{ padding: '0 1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ color: '#1E293B' }}>Quality Analytics Dashboard</h2>
          <div>
            <label style={{ marginRight: '8px', color: '#64748B', fontSize: '13px' }}>Period:</label>
            <select 
              value={period} 
              onChange={(e) => setPeriod(e.target.value)}
              style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #E2E8F0', background: 'white' }}
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <div className="loading-spinner"></div>
          <p>Loading analytics data...</p>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Batches Inspected</h3>
              <div className="value">{analytics?.totalBatches || 0}</div>
            </div>
            <div className="stat-card">
              <h3>Overall Pass Rate</h3>
              <div className="value">{analytics?.passRate || 0}%</div>
            </div>
            <div className="stat-card">
              <h3>Total Defects Found</h3>
              <div className="value">
                {analytics?.defectFrequency ? Object.values(analytics.defectFrequency).reduce((a, b) => a + b, 0) : 0}
              </div>
            </div>
          </div>

          {/* Charts Grid */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', 
            gap: '1.5rem',
            padding: '0 1.5rem 1.5rem 1.5rem'
          }}>
            {/* Bar Chart - Defect Distribution */}
            <div style={{ 
              background: 'white', 
              borderRadius: '20px', 
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              border: '1px solid #E2E8F0'
            }}>
              <div style={{ height: '350px' }}>
                <Bar data={barChartData} options={barChartOptions} />
              </div>
            </div>

            {/* Line Chart - Pass Rate Trend */}
            <div style={{ 
              background: 'white', 
              borderRadius: '20px', 
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              border: '1px solid #E2E8F0'
            }}>
              <div style={{ height: '350px' }}>
                <Line data={lineChartData} options={lineChartOptions} />
              </div>
            </div>

            {/* Doughnut Chart - Pass/Fail Ratio */}
            <div style={{ 
              background: 'white', 
              borderRadius: '20px', 
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              border: '1px solid #E2E8F0'
            }}>
              <div style={{ height: '300px' }}>
                <Doughnut data={doughnutData} options={doughnutOptions} />
              </div>
            </div>

            {/* Summary Table */}
            <div style={{ 
              background: 'white', 
              borderRadius: '20px', 
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              border: '1px solid #E2E8F0'
            }}>
              <h3 style={{ color: '#1E293B', marginBottom: '1rem', fontSize: '16px' }}>Defect Summary by Type</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #E2E8F0' }}>
                      <th style={{ padding: '10px', textAlign: 'left', color: '#64748B', fontSize: '12px' }}>Defect Type</th>
                      <th style={{ padding: '10px', textAlign: 'center', color: '#64748B', fontSize: '12px' }}>Count</th>
                      <th style={{ padding: '10px', textAlign: 'center', color: '#64748B', fontSize: '12px' }}>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics?.defectFrequency && Object.entries(analytics.defectFrequency).map(([type, count]) => {
                      const total = Object.values(analytics.defectFrequency).reduce((a, b) => a + b, 0);
                      const percentage = ((count / total) * 100).toFixed(1);
                      return (
                        <tr key={type} style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '10px', color: '#1E293B', fontSize: '13px' }}>{type.replace('_', ' ').toUpperCase()}</td>
                          <td style={{ padding: '10px', textAlign: 'center', color: '#1E293B', fontSize: '13px' }}>{count}</td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                              <div style={{ 
                                width: `${percentage}%`, 
                                maxWidth: '80px', 
                                height: '6px', 
                                background: '#0F3B5C', 
                                borderRadius: '3px' 
                              }}></div>
                              <span style={{ fontSize: '12px', color: '#64748B' }}>{percentage}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Analytics;
