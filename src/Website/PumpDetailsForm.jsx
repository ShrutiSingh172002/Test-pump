import React, { useState } from "react";
import { FaUpload, FaPlus, FaTrash, FaArrowLeft, FaDownload, FaCheckCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import { PumpDetailsService } from "../services/pumpDetailsService";
import "./PumpDetailsForm.css";

const PumpDetailsForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    customerName: '',
    email: '',
    phone: '',
    make: '',
    model: '',
    flow: '',
    head: '',
    bkw: '',
    efficiency: '',
    pumpCurve: null,
    csDrawing: null,
    otherDocuments: []
  });
  const [additionalDocs, setAdditionalDocs] = useState([{ id: 1, file: null, label: '' }]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submittedData, setSubmittedData] = useState(null);
  const [showSubmittedData, setShowSubmittedData] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (field === 'pumpCurve' || field === 'csDrawing') {
      setFormData(prev => ({
        ...prev,
        [field]: file
      }));
    }
  };

  const handleAdditionalDocChange = (id, field, value) => {
    setAdditionalDocs(prev => 
      prev.map(doc => 
        doc.id === id ? { ...doc, [field]: value } : doc
      )
    );
  };

  const addDocumentField = () => {
    const newId = Math.max(...additionalDocs.map(doc => doc.id)) + 1;
    setAdditionalDocs(prev => [...prev, { id: newId, file: null, label: '' }]);
  };

  const removeDocumentField = (id) => {
    if (additionalDocs.length > 1) {
      setAdditionalDocs(prev => prev.filter(doc => doc.id !== id));
    }
  };

  const handleDownloadTemplate = () => {
    if (!submittedData) return;

    const templateContent = `REVERSE ENGINEERING PROJECT TEMPLATE

Submission ID: #${submittedData.id}
Date: ${new Date(submittedData.created_at).toLocaleDateString()}

CUSTOMER INFORMATION
-------------------
Name: ${submittedData.customer_name}
Email: ${submittedData.email}
Phone: ${submittedData.phone}

PUMP SPECIFICATIONS
------------------
Make: ${submittedData.make}
Model: ${submittedData.model}
Flow: ${submittedData.flow} m³/hr
Head: ${submittedData.head} meters
BKW: ${submittedData.bkw} KWH
Efficiency: ${submittedData.efficiency}%

UPLOADED DOCUMENTS
-----------------
${submittedData.pump_curve ? '✓ Pump Curve' : '✗ Pump Curve (Not provided)'}
${submittedData.cs_drawing ? '✓ C/S Drawing with Part List' : '✗ C/S Drawing with Part List (Not provided)'}
${submittedData.additional_documents && submittedData.additional_documents.length > 0 
  ? submittedData.additional_documents.map(doc => `✓ ${doc.label}`).join('\n')
  : '✗ No additional documents provided'
}

PROJECT NEXT STEPS
------------------
1. Technical Review - Our engineering team will review your pump specifications and uploaded documents
2. Initial Assessment - We'll provide a preliminary analysis and feasibility study
3. Detailed Proposal - You'll receive a comprehensive proposal with timeline and pricing
4. Project Execution - Upon approval, we'll begin the reverse engineering process
5. Quality Assurance - All components will undergo rigorous testing and validation
6. Delivery - Final components and documentation will be delivered as per agreed timeline

CONTACT INFORMATION
------------------
For any queries regarding this project, please contact us with your Submission ID: #${submittedData.id}

Email: info@shaftandseal.com
Phone: +91-XXXXXXXXXX

Thank you for choosing Shaft & Seal for your reverse engineering needs!

---
Generated on: ${new Date().toLocaleString()}
Shaft & Seal - Engineering Reliability
`;

    const blob = new Blob([templateContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Pump_Project_Template_${submittedData.id}_${submittedData.make}_${submittedData.model}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    const submitData = new FormData();
    
    Object.keys(formData).forEach(key => {
      if (key !== 'pumpCurve' && key !== 'csDrawing' && key !== 'otherDocuments') {
        submitData.append(key, formData[key]);
      }
    });
    
    if (formData.pumpCurve) submitData.append('pumpCurve', formData.pumpCurve);
    if (formData.csDrawing) submitData.append('csDrawing', formData.csDrawing);
    
    additionalDocs.forEach((doc, index) => {
      if (doc.file && doc.label) {
        submitData.append(`additionalDoc_${index}`, doc.file);
        submitData.append(`additionalDocLabel_${index}`, doc.label);
      }
    });

    try {
      const result = await PumpDetailsService.submitPumpDetails(submitData);
      
      if (result.success) {
        setMessage({ 
          type: 'success', 
          text: `${result.message} ${result.additional_documents_count > 0 ? `${result.additional_documents_count} additional documents uploaded.` : ''}` 
        });
        
        setSubmittedData(result.submission);
        setShowSubmittedData(true);
        
        setFormData({
          customerName: '', email: '', phone: '', make: '', model: '',
          flow: '', head: '', bkw: '', efficiency: '',
          pumpCurve: null, csDrawing: null, otherDocuments: []
        });
        setAdditionalDocs([{ id: 1, file: null, label: '' }]);
        
      } else {
        setMessage({ 
          type: 'error', 
          text: result.error || 'Failed to submit pump details. Please try again.' 
        });
        if (result.details) {
          console.error('Validation errors:', result.details);
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setMessage({ 
        type: 'error', 
        text: 'Network error. Please check your connection and try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="pump-details-form-page">
        <Navbar />
        
        {/* Header Section */}
        <div className="form-header">
          <h1 className="form-page-title">Pump Details Form</h1>
          <p className="form-page-subtitle">Please provide detailed information about your pump for reverse engineering services</p>
        </div>

        {/* Message Display */}
        {message.text && (
          <div className={`message ${message.type}`} style={{
            padding: '15px',
            margin: '20px auto',
            maxWidth: '800px',
            borderRadius: '8px',
            textAlign: 'center',
            backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da',
            color: message.type === 'success' ? '#155724' : '#721c24',
            border: `1px solid ${message.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`
          }}>
            {message.text}
          </div>
        )}

        {/* Pump Details Form */}
        <div className="pump-form-container">
          <form onSubmit={handleSubmit} className="pump-form">
            {/* Customer Info Section */}
            <div className="form-section">
              <h3 className="section-title">Customer Information</h3>
              <div className="form-row">
                <div className="form-group">
                  <input
                    type="text"
                    name="customerName"
                    placeholder="Customer Name"
                    value={formData.customerName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Pump Details Section */}
            <div className="form-section">
              <h3 className="section-title">Pump Details</h3>
              <div className="form-row">
                <div className="form-group">
                  <input
                    type="text"
                    name="make"
                    placeholder="Make"
                    value={formData.make}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <input
                    type="text"
                    name="model"
                    placeholder="Model"
                    value={formData.model}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label className="input-label">Flow (m³/hr)</label>
                  <input
                    type="number"
                    name="flow"
                    placeholder="Flow"
                    value={formData.flow}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="input-label">Head (meter)</label>
                  <input
                    type="number"
                    name="head"
                    placeholder="Head"
                    value={formData.head}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label className="input-label">BKW (KWH)</label>
                  <input
                    type="number"
                    name="bkw"
                    placeholder="BKW"
                    value={formData.bkw}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="input-label">Efficiency (%)</label>
                  <input
                    type="number"
                    name="efficiency"
                    placeholder="Efficiency"
                    value={formData.efficiency}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Document Upload Section */}
            <div className="form-section">
              <h3 className="section-title">Document Upload</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label className="upload-label">Pump Curve</label>
                  <div className="file-upload-wrapper">
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleFileChange(e, 'pumpCurve')}
                      id="pumpCurve"
                    />
                    <label htmlFor="pumpCurve" className="file-upload-btn">
                      <FaUpload /> Attach PDF or JPG
                    </label>
                    {formData.pumpCurve && (
                      <span className="file-name">{formData.pumpCurve.name}</span>
                    )}
                  </div>
                </div>
                
                <div className="form-group">
                  <label className="upload-label">C/S Drawing with Part List</label>
                  <div className="file-upload-wrapper">
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleFileChange(e, 'csDrawing')}
                      id="csDrawing"
                    />
                    <label htmlFor="csDrawing" className="file-upload-btn">
                      <FaUpload /> Attach PDF or JPG
                    </label>
                    {formData.csDrawing && (
                      <span className="file-name">{formData.csDrawing.name}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Additional Documents */}
              <div className="additional-docs-section">
                <h4 className="subsection-title">Other Documents</h4>
                
                {additionalDocs.map((doc) => (
                  <div key={doc.id} className="additional-doc-row">
                    <div className="form-group">
                      <input
                        type="text"
                        placeholder="Document Label"
                        value={doc.label}
                        onChange={(e) => handleAdditionalDocChange(doc.id, 'label', e.target.value)}
                      />
                    </div>
                    
                    <div className="form-group">
                      <div className="file-upload-wrapper">
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => handleAdditionalDocChange(doc.id, 'file', e.target.files[0])}
                          id={`additionalDoc_${doc.id}`}
                        />
                        <label htmlFor={`additionalDoc_${doc.id}`} className="file-upload-btn">
                          <FaUpload /> Attach PDF or JPG
                        </label>
                        {doc.file && (
                          <span className="file-name">{doc.file.name}</span>
                        )}
                      </div>
                    </div>
                    
                    <button
                      type="button"
                      className="remove-doc-btn"
                      onClick={() => removeDocumentField(doc.id)}
                      disabled={additionalDocs.length === 1}
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}
                
                <button
                  type="button"
                  className="add-doc-btn"
                  onClick={addDocumentField}
                >
                  <FaPlus /> Add Another Document
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <div className="form-submit-section">
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit All'}
              </button>
            </div>
          </form>
        </div>

        {/* Submitted Data Display Section */}
        {showSubmittedData && submittedData && (
          <div className="submitted-data-section" style={{
            backgroundColor: '#d4edda',
            border: '1px solid #c3e6cb',
            borderRadius: '8px',
            padding: '30px',
            margin: '30px auto',
            maxWidth: '800px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <FaCheckCircle style={{ color: '#28a745', fontSize: '24px', marginRight: '10px' }} />
              <h2 style={{ color: '#155724', margin: 0 }}>Submission Successful!</h2>
            </div>
            
            <p style={{ color: '#155724', marginBottom: '25px', textAlign: 'center' }}>
              Your pump details have been successfully submitted and stored in our database. Here's a summary of your submission:
            </p>

            <div className="submission-details" style={{
              backgroundColor: '#fff',
              border: '1px solid #dee2e6',
              borderRadius: '6px',
              padding: '20px',
              textAlign: 'left',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
                <div>
                  <strong>Customer Name:</strong> {submittedData.customer_name}
                </div>
                <div>
                  <strong>Email:</strong> {submittedData.email}
                </div>
                <div>
                  <strong>Phone:</strong> {submittedData.phone}
                </div>
                <div>
                  <strong>Submission ID:</strong> #{submittedData.id}
                </div>
              </div>
              
              <div style={{ borderTop: '1px solid #dee2e6', paddingTop: '15px', marginBottom: '15px' }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#495057' }}>Pump Specifications</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div><strong>Make:</strong> {submittedData.make}</div>
                  <div><strong>Model:</strong> {submittedData.model}</div>
                  <div><strong>Flow:</strong> {submittedData.flow} m³/hr</div>
                  <div><strong>Head:</strong> {submittedData.head} meters</div>
                  <div><strong>BKW:</strong> {submittedData.bkw} KWH</div>
                  <div><strong>Efficiency:</strong> {submittedData.efficiency}%</div>
                </div>
              </div>

              {(submittedData.pump_curve || submittedData.cs_drawing || (submittedData.additional_documents && submittedData.additional_documents.length > 0)) && (
                <div style={{ borderTop: '1px solid #dee2e6', paddingTop: '15px' }}>
                  <h4 style={{ margin: '0 0 10px 0', color: '#495057' }}>Uploaded Documents</h4>
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    {submittedData.pump_curve && <li>Pump Curve</li>}
                    {submittedData.cs_drawing && <li>C/S Drawing with Part List</li>}
                    {submittedData.additional_documents && submittedData.additional_documents.map((doc, index) => (
                      <li key={index}>{doc.label}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div style={{ textAlign: 'center' }}>
              <button 
                onClick={() => handleDownloadTemplate()}
                style={{
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '6px',
                  fontSize: '16px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <FaDownload /> Download Project Template
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="footer-audit-paragraph">
        <div className="footer-content">
          <div className="footer-copyright-left">
            <p className="footer-copyright-text">
              © 2025 Shaft & Seal. All rights reserved.
            </p>
          </div>
          
          <div className="footer-social-section">
            <h3 className="footer-heading">Connect With Us</h3>
            <div className="social-icons">
              <a href="https://youtube.com/@shaftnseal?si=rdVfDZ7qPpfzzHxS" target="_blank" rel="noopener noreferrer" title="YouTube">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>
              <a href="https://www.instagram.com/shaftnseal" target="_blank" rel="noopener noreferrer" title="Instagram">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
              <a href="https://www.facebook.com/profile.php?id=61578595061965" target="_blank" rel="noopener noreferrer" title="Facebook">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a href="https://x.com/ShaftnSeal" target="_blank" rel="noopener noreferrer" title="Twitter" className="x-link-text">
                x
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default PumpDetailsForm;
