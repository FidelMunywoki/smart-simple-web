import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const generateInspectionReport = async (inspectionData, orderData, companyInfo) => {
  const reportElement = document.createElement('div');
  reportElement.style.position = 'absolute';
  reportElement.style.left = '-9999px';
  reportElement.style.top = '0';
  reportElement.style.width = '800px';
  reportElement.style.backgroundColor = 'white';
  reportElement.style.padding = '0';
  reportElement.style.fontFamily = 'Inter, Helvetica, Arial, sans-serif';
  
  const inspectionDate = new Date(inspectionData.inspectionDate).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  
  const totalDefects = inspectionData.defects?.reduce((sum, d) => sum + d.count, 0) || 0;
  const defectRate = orderData?.quantityMetres ? ((totalDefects / orderData.quantityMetres) * 100).toFixed(2) : '0.00';
  
  const defectRows = inspectionData.defects?.map(defect => `
    <tr style="border-bottom: 1px solid #E2E8F0;">
      <td style="padding: 12px 8px; color: #1E293B; font-size: 13px;">${defect.type.replace('_', ' ').toUpperCase()}</td>
      <td style="padding: 12px 8px; text-align: center; color: #1E293B; font-size: 13px;">${defect.count}</td>
      <td style="padding: 12px 8px; text-align: center;">
        <span style="background: ${defect.severity === 'critical' ? '#FEE2E2' : defect.severity === 'major' ? '#FEF3C7' : '#D1FAE5'}; color: ${defect.severity === 'critical' ? '#991B1B' : defect.severity === 'major' ? '#92400E' : '#065F46'}; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600;">
          ${defect.severity.toUpperCase()}
        </span>
      </td>
     </tr>
  `).join('');
  
  reportElement.innerHTML = `
    <div style="max-width: 800px; margin: 0 auto; background: white;">
      <!-- Header with Company Branding -->
      <div style="background: #0F3B5C; padding: 30px 40px; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">SMART SIMPLE</h1>
        <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0 0; font-size: 12px; letter-spacing: 1px;">QUALITY INSPECTION CERTIFICATE</p>
      </div>
      
      <!-- Certificate Body -->
      <div style="padding: 40px;">
        <!-- Certificate Title -->
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="display: inline-block; border-bottom: 3px solid #0F3B5C; padding-bottom: 8px;">
            <h2 style="color: #0F3B5C; margin: 0; font-size: 20px; font-weight: 600;">INSPECTION CERTIFICATE</h2>
          </div>
          <p style="color: #64748B; margin: 12px 0 0 0; font-size: 12px;">This certificate confirms that the following batch has been inspected</p>
        </div>
        
        <!-- Order Information Card -->
        <div style="background: #F8FAFC; border-radius: 12px; padding: 20px; margin-bottom: 30px; border: 1px solid #E2E8F0;">
          <h3 style="color: #0F3B5C; margin: 0 0 16px 0; font-size: 14px; font-weight: 600; letter-spacing: 0.5px;">ORDER INFORMATION</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 6px 0; color: #64748B; font-size: 12px; width: 35%;">Order Number</td>
              <td style="padding: 6px 0; color: #1E293B; font-size: 13px; font-weight: 500;">${orderData?.orderNumber || 'N/A'}</td>
              <td style="padding: 6px 0; color: #64748B; font-size: 12px; width: 35%;">Batch Number</td>
              <td style="padding: 6px 0; color: #1E293B; font-size: 13px; font-weight: 500;">${inspectionData.batchNumber || orderData?.batchNumber || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748B; font-size: 12px;">Customer</td>
              <td style="padding: 6px 0; color: #1E293B; font-size: 13px; font-weight: 500;">${orderData?.customerName || 'N/A'}</td>
              <td style="padding: 6px 0; color: #64748B; font-size: 12px;">Product Type</td>
              <td style="padding: 6px 0; color: #1E293B; font-size: 13px; font-weight: 500;">${orderData?.productType || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748B; font-size: 12px;">Inspection Date</td>
              <td style="padding: 6px 0; color: #1E293B; font-size: 13px; font-weight: 500;">${inspectionDate}</td>
              <td style="padding: 6px 0; color: #64748B; font-size: 12px;">Inspector</td>
              <td style="padding: 6px 0; color: #1E293B; font-size: 13px; font-weight: 500;">${inspectionData.inspectorName || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748B; font-size: 12px;">Quantity (metres)</td>
              <td style="padding: 6px 0; color: #1E293B; font-size: 13px; font-weight: 500;">${orderData?.quantityMetres?.toLocaleString() || 'N/A'}</td>
              <td style="padding: 6px 0; color: #64748B; font-size: 12px;">Defect Rate</td>
              <td style="padding: 6px 0; color: #1E293B; font-size: 13px; font-weight: 500;">${defectRate}%</td>
            </tr>
          </table>
        </div>
        
        <!-- Defects Table -->
        <div style="margin-bottom: 30px;">
          <h3 style="color: #0F3B5C; margin: 0 0 16px 0; font-size: 14px; font-weight: 600; letter-spacing: 0.5px;">DEFECT SUMMARY</h3>
          <table style="width: 100%; border-collapse: collapse; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden;">
            <thead>
              <tr style="background: #F1F5F9;">
                <th style="padding: 12px 8px; text-align: left; color: #475569; font-size: 12px; font-weight: 600; border-bottom: 1px solid #E2E8F0;">Defect Type</th>
                <th style="padding: 12px 8px; text-align: center; color: #475569; font-size: 12px; font-weight: 600; border-bottom: 1px solid #E2E8F0;">Count</th>
                <th style="padding: 12px 8px; text-align: center; color: #475569; font-size: 12px; font-weight: 600; border-bottom: 1px solid #E2E8F0;">Severity</th>
              </tr>
            </thead>
            <tbody>
              ${defectRows || '<tr><td colspan="3" style="text-align: center; padding: 30px; color: #64748B;">No defects recorded</td></tr>'}
              <tr style="background: #F8FAFC; font-weight: 600;">
                <td style="padding: 12px 8px; color: #1E293B; font-size: 13px;">TOTAL</td>
                <td style="padding: 12px 8px; text-align: center; color: #1E293B; font-size: 15px;">${totalDefects}</td>
                <td style="padding: 12px 8px; text-align: center;"></td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Result Banner -->
        <div style="text-align: center; margin-bottom: 30px; padding: 24px; background: ${inspectionData.passFail ? '#F0FDF4' : '#FEF2F2'}; border-radius: 16px; border: 1px solid ${inspectionData.passFail ? '#DCFCE7' : '#FEE2E2'};">
          <div style="display: inline-block; padding: 8px 24px; background: ${inspectionData.passFail ? '#22C55E' : '#EF4444'}; border-radius: 40px;">
            <span style="color: white; font-size: 18px; font-weight: 700; letter-spacing: 1px;">
              ${inspectionData.passFail ? '✓ PASSED' : '✗ FAILED'}
            </span>
          </div>
          <p style="color: ${inspectionData.passFail ? '#166534' : '#991B1B'}; margin: 16px 0 0 0; font-size: 12px;">
            ${inspectionData.passFail ? 'All quality standards have been met' : 'This batch does not meet quality standards'}
          </p>
        </div>
        
        <!-- Notes -->
        ${inspectionData.notes ? `
        <div style="margin-bottom: 30px; background: #FFFBEB; padding: 16px; border-radius: 12px; border-left: 3px solid #F59E0B;">
          <h4 style="color: #92400E; margin: 0 0 8px 0; font-size: 12px; font-weight: 600;">INSPECTOR NOTES</h4>
          <p style="color: #78350F; margin: 0; font-size: 12px; line-height: 1.5;">${inspectionData.notes}</p>
        </div>
        ` : ''}
        
        <!-- QR Code Placeholder / Footer -->
        <div style="text-align: center; border-top: 1px solid #E2E8F0; padding-top: 20px; margin-top: 20px;">
          <div style="display: flex; justify-content: space-between; align-items: center; font-size: 10px; color: #94A3B8;">
            <span>Certificate ID: ${new Date().getTime()}</span>
            <span>Generated: ${new Date().toLocaleString()}</span>
          </div>
          <p style="color: #94A3B8; font-size: 10px; margin-top: 12px;">
            This certificate is electronically generated and valid without signature.<br>
            Smart Simple Quality Inspection System © ${new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(reportElement);
  
  const canvas = await html2canvas(reportElement, {
    scale: 2.5,
    backgroundColor: '#ffffff',
    logging: false,
    useCORS: true
  });
  
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');
  const imgWidth = 210;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  
  pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
  pdf.save(`Inspection_Certificate_${orderData?.orderNumber || 'Report'}_${new Date().toISOString().split('T')[0]}.pdf`);
  
  document.body.removeChild(reportElement);
};

export default generateInspectionReport;
