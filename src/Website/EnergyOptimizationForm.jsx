import React, { useState } from "react";
import "./EnergyOptimizationForm.css";
import Navbar from "./Navbar";
import { useNavigate } from "react-router-dom";
import { FaYoutube, FaInstagram, FaFacebook, FaDownload, FaCheckCircle } from "react-icons/fa";

const EnergyOptimizationForm = () => {
  const navigate = useNavigate();
  const [selectedProject, setSelectedProject] = useState('');
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState('');
  
  // Form data state
  const [formData, setFormData] = useState({
    projectType: '',
    daTankHeight: '',
    boilerDrumHeight: '',
    daTankPressure: '',
    boilerDrumPressure: '',
    feedWaterTemp: '',
    specificGravity: '',
    actualFlow24hrs: '',
    actualFlowRequired: '',
    flowQnp: '',
    headHnp: '',
    bkwBkwnp: '',
    efficiency: '',
    qhnpFile: null,
    qhactFile: null,
    qhmodFile: null
  });
  
  // Submission state
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submittedData, setSubmittedData] = useState(null);
  const [showSubmittedData, setShowSubmittedData] = useState(false);

  const getImagePath = (projectType) => {
    switch (projectType) {
      case '1R + 1S':
        return '/1R-1S.jpg';
      case '2R + 1S':
        return '/2R-1S.jpg';
      case 'MS + MR':
        return '/MS-MR.jpg';
      default:
        return '';
    }
  };

  const getPdfPath = (projectType) => {
    switch (projectType) {
      case '1R + 1S':
        return encodeURI('/1 R 1 S.pdf');
      case '2R + 1S':
        return encodeURI('/2R 1S.pdf');
      case 'MS + MR':
        return encodeURI('/MS MR.pdf');
      default:
        return '';
    }
  };

  const handleProjectSelection = (projectType) => {
    setSelectedProject(projectType);
    setImageLoaded(false);
    setImageError('');
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
    setImageError('');
  };

  const handleImageError = () => {
    setImageLoaded(false);
    setImageError('Failed to load design image');
  };

  // Form input handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e, fieldName) => {
    const file = e.target.files[0];
    setFormData(prev => ({
      ...prev,
      [fieldName]: file
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    const submitData = {
      ...formData,
      projectType: selectedProject,
      id: Date.now(), 
      created_at: new Date().toISOString()
    };

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMessage({ 
        type: 'success', 
        text: 'Energy optimization project submitted successfully!' 
      });
      
      setSubmittedData(submitData);
      setShowSubmittedData(true);
      
      setFormData({
        projectType: '',
        daTankHeight: '',
        boilerDrumHeight: '',
        daTankPressure: '',
        boilerDrumPressure: '',
        feedWaterTemp: '',
        specificGravity: '',
        actualFlow24hrs: '',
        actualFlowRequired: '',
        flowQnp: '',
        headHnp: '',
        bkwBkwnp: '',
        efficiency: '',
        qhnpFile: null,
        qhactFile: null,
        qhmodFile: null
      });
      
    } catch (error) {
      console.error('Error submitting form:', error);
      setMessage({ 
        type: 'error', 
        text: 'Failed to submit energy optimization project. Please try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Download template handler
  const handleDownloadTemplate = () => {
    if (!submittedData) return;

    const templateContent = `ENERGY OPTIMIZATION PROJECT TEMPLATE

Submission ID: #${submittedData.id}
Date: ${new Date(submittedData.created_at).toLocaleDateString()}
Project Type: ${submittedData.projectType}

PROCESS PARAMETERS
------------------
DA Tank Height from Pump Center line (h1): ${submittedData.daTankHeight || 'Not provided'} m
Boiler Drum Height from Pump Center line (h2): ${submittedData.boilerDrumHeight || 'Not provided'} m
DA Tank Pressure (P1): ${submittedData.daTankPressure || 'Not provided'} Kg/cm²
Boiler Drum Pressure (P2): ${submittedData.boilerDrumPressure || 'Not provided'} Kg/cm²
Feed Water Temperature (t): ${submittedData.feedWaterTemp || 'Not provided'} °C
Specific Gravity at t (SG): ${submittedData.specificGravity || 'Not provided'}
Actual Flow - 24 hrs (Totalizer Reading) (Mact): ${submittedData.actualFlow24hrs || 'Not provided'} TPH
Actual Flow Required (Qact): ${submittedData.actualFlowRequired || 'Not provided'} m³/hr

NAME PLATE READING
------------------
Flow (Qnp): ${submittedData.flowQnp || 'Not provided'} m³/hr
Head (Hnp): ${submittedData.headHnp || 'Not provided'} m
BKW (BKWnp): ${submittedData.bkwBkwnp || 'Not provided'} KWH
Efficiency (ηnp): ${submittedData.efficiency || 'Not provided'}%

UPLOADED DOCUMENTS
-----------------
${submittedData.qhnpFile ? '✓ QHnp Document' : '✗ QHnp Document (Not provided)'}
${submittedData.qhactFile ? '✓ Qnp to Qhact Modification Document' : '✗ Qnp to Qhact Modification Document (Not provided)'}
${submittedData.qhmodFile ? '✓ Qhmod Document' : '✗ Qhmod Document (Not provided)'}

PROJECT NEXT STEPS
------------------
1. Technical Review - Our engineering team will review your energy optimization parameters
2. Analysis & Calculations - We'll perform detailed energy efficiency calculations
3. Optimization Proposal - You'll receive a comprehensive optimization proposal
4. Implementation Plan - Upon approval, we'll provide detailed implementation guidelines
5. Performance Monitoring - We'll help establish monitoring systems for ongoing optimization
6. Results Validation - Final performance validation and efficiency improvements documentation

CONTACT INFORMATION
------------------
For any queries regarding this project, please contact us with your Submission ID: #${submittedData.id}

Email: info@shaftandseal.com
Phone: +91-XXXXXXXXXX

Thank you for choosing Shaft & Seal for your energy optimization needs!

---
Generated on: ${new Date().toLocaleString()}
Shaft & Seal - Engineering Reliability
`;

    const blob = new Blob([templateContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Energy_Optimization_Template_${submittedData.id}_${submittedData.projectType.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="energy-optimization-form-page">
        <Navbar />
        
        {/* Header Section */}
        <div className="form-header">
          <h1 className="form-page-title">Energy Optimization Form</h1>
          <p className="form-page-subtitle">Configure your energy optimization project parameters and upload required documents</p>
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

        {/* Energy Optimization Form */}
        <div className="energy-form-container">
          <div className="energy-form">
            {/* Project Selection */}
            <div className="form-section">
              <h3 className="section-title">Choose Your Project</h3>
              
              <div className="project-options">
                <div 
                  className={`project-option ${selectedProject === '1R + 1S' ? 'selected' : ''}`}
                  onClick={() => handleProjectSelection('1R + 1S')}
                >
                  <div className="project-option-content">
                    <h3>1R + 1S</h3>
                    <p>Single Rotor + Single Stage configuration</p>
                  </div>
                </div>
                
                <div 
                  className={`project-option ${selectedProject === '2R + 1S' ? 'selected' : ''}`}
                  onClick={() => handleProjectSelection('2R + 1S')}
                >
                  <div className="project-option-content">
                    <h3>2R + 1S</h3>
                    <p>Double Rotor + Single Stage configuration</p>
                  </div>
                </div>
                
                <div 
                  className={`project-option ${selectedProject === 'MS + MR' ? 'selected' : ''}`}
                  onClick={() => handleProjectSelection('MS + MR')}
                >
                  <div className="project-option-content">
                    <h3>MS + MR</h3>
                    <p>Multi Stage + Multi Rotor configuration</p>
                  </div>
                </div>
              </div>
            </div>

            {selectedProject && (
              <>
                {/* Design Section */}
                <div className="form-section">
                  <h3 className="section-title">Design for {selectedProject}</h3>
                  <div className="design-viewer">
                    {!selectedProject ? (
                      <div className="image-preview">
                        <div className="image-icon">
                          <svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
                          </svg>
                        </div>
                        <h4>Select a Project</h4>
                        <p>Choose a project type to view the design</p>
                      </div>
                    ) : imageError ? (
                      <div className="image-error">
                        <div className="error-icon">
                          <svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor" style={{ color: '#dc3545' }}>
                            <path d="M12,2L13.09,8.26L22,9L13.09,9.74L12,16L10.91,9.74L2,9L10.91,8.26L12,2M12,7A2,2 0 0,0 10,9A2,2 0 0,0 12,11A2,2 0 0,0 14,9A2,2 0 0,0 12,7Z"/>
                          </svg>
                        </div>
                        <h4>Error Loading Design</h4>
                        <p>{imageError}</p>
                        <button 
                          onClick={() => handleProjectSelection(selectedProject)} 
                          style={{
                            padding: '8px 16px',
                            backgroundColor: '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Retry
                        </button>
                      </div>
                    ) : (
                      <div className="image-display">
                        {!imageLoaded && (
                          <div className="image-loading">
                            <div className="loading-spinner" style={{
                              width: '40px',
                              height: '40px',
                              border: '4px solid #f3f3f3',
                              borderTop: '4px solid #007bff',
                              borderRadius: '50%',
                              animation: 'spin 1s linear infinite',
                              margin: '0 auto 16px'
                            }}></div>
                            <h4>Loading Design...</h4>
                            <p>Please wait while we load the {selectedProject} design image</p>
                          </div>
                        )}
                        <img 
                          src={getImagePath(selectedProject)}
                          alt={`${selectedProject} Design`}
                          onLoad={handleImageLoad}
                          onError={handleImageError}
                          style={{ 
                            width: '400px',
                            height: '300px',
                            objectFit: 'cover',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            display: imageLoaded ? 'block' : 'none',
                            margin: '0 auto'
                          }}
                        />
                        {imageLoaded && (
                          <div className="image-info">
                            <p><strong>{selectedProject}</strong> Design Document</p>
                            <p>Design preview shown above</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="design-actions">
                    <a 
                      href={getPdfPath(selectedProject)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="view-design-btn"
                      style={{ display: selectedProject ? 'inline-block' : 'none' }}
                    >
                      View Full Design PDF
                    </a>
                    <a 
                      href={getPdfPath(selectedProject)}
                      download
                      className="download-design-btn"
                      style={{ display: selectedProject ? 'inline-block' : 'none' }}
                    >
                      Download Design PDF
                    </a>
                  </div>
                </div>

                {/* Project Details Form */}
                <div className="form-section">
                  <h3 className="section-title">Project Details - {selectedProject}</h3>
                  <form className="project-details-form" onSubmit={handleSubmit}>
                    {/* Process Parameters */}
                    <div className="form-group-section">
                      <h4>Process Parameters</h4>
                      <div className="form-row">
                        <div className="form-group">
                          <label>DA Tank Height from Pump Center line (h1)</label>
                          <input 
                            type="number" 
                            name="daTankHeight"
                            value={formData.daTankHeight}
                            onChange={handleInputChange}
                            placeholder="14" 
                          />
                          <span className="unit">m</span>
                        </div>
                        <div className="form-group">
                          <label>Boiler Drum Height from Pump Center line (h2)</label>
                          <input 
                            type="number" 
                            name="boilerDrumHeight"
                            value={formData.boilerDrumHeight}
                            onChange={handleInputChange}
                            placeholder="34" 
                          />
                          <span className="unit">m</span>
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>DA Tank Pressure (P1)</label>
                          <input 
                            type="number" 
                            name="daTankPressure"
                            value={formData.daTankPressure}
                            onChange={handleInputChange}
                            step="0.1" 
                            placeholder="1.5" 
                          />
                          <span className="unit">Kg/cm²</span>
                        </div>
                        <div className="form-group">
                          <label>Boiler Drum Pressure (P2)</label>
                          <input 
                            type="number" 
                            name="boilerDrumPressure"
                            value={formData.boilerDrumPressure}
                            onChange={handleInputChange}
                            step="0.1" 
                            placeholder="68" 
                          />
                          <span className="unit">Kg/cm²</span>
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Feed Water Temperature (t)</label>
                          <input 
                            type="number" 
                            name="feedWaterTemp"
                            value={formData.feedWaterTemp}
                            onChange={handleInputChange}
                            placeholder="130" 
                          />
                          <span className="unit">°C</span>
                        </div>
                        <div className="form-group">
                          <label>Specific Gravity at t (SG)</label>
                          <input 
                            type="number" 
                            name="specificGravity"
                            value={formData.specificGravity}
                            onChange={handleInputChange}
                            step="0.0001" 
                            placeholder="0.9388" 
                          />
                          <span className="unit">-</span>
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Actual Flow - 24 hrs (Totalizer Reading) (Mact)</label>
                          <input 
                            type="number" 
                            name="actualFlow24hrs"
                            value={formData.actualFlow24hrs}
                            onChange={handleInputChange}
                            placeholder="980" 
                          />
                          <span className="unit">TPH</span>
                        </div>
                        <div className="form-group">
                          <label>Actual Flow Required (Qact)</label>
                          <input 
                            type="number" 
                            name="actualFlowRequired"
                            value={formData.actualFlowRequired}
                            onChange={handleInputChange}
                            step="0.1" 
                            placeholder="43.5" 
                          />
                          <span className="unit">m³/hr</span>
                        </div>
                      </div>
                    </div>

                    {/* Name Plate Reading */}
                    <div className="form-group-section">
                      <h4>Name Plate Reading</h4>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Flow (Qnp)</label>
                          <input 
                            type="number" 
                            name="flowQnp"
                            value={formData.flowQnp}
                            onChange={handleInputChange}
                            placeholder="60" 
                          />
                          <span className="unit">m³/hr</span>
                        </div>
                        <div className="form-group">
                          <label>Head (Hnp)</label>
                          <input 
                            type="number" 
                            name="headHnp"
                            value={formData.headHnp}
                            onChange={handleInputChange}
                            placeholder="910" 
                          />
                          <span className="unit">m</span>
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>BKW (BKWnp)</label>
                          <input 
                            type="number" 
                            name="bkwBkwnp"
                            value={formData.bkwBkwnp}
                            onChange={handleInputChange}
                            placeholder="235" 
                          />
                          <span className="unit">KWH</span>
                        </div>
                        <div className="form-group">
                          <label>Efficiency (ηnp)</label>
                          <input 
                            type="number" 
                            name="efficiency"
                            value={formData.efficiency}
                            onChange={handleInputChange}
                            step="0.01" 
                            placeholder="0.65" 
                          />
                          <span className="unit">%</span>
                        </div>
                      </div>
                    </div>

                    {/* Upload Section */}
                    <div className="form-group-section">
                      <h4>Upload Files</h4>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Upload QHnp</label>
                          <input 
                            type="file" 
                            onChange={(e) => handleFileChange(e, 'qhnpFile')}
                            accept=".pdf,.xlsx,.xls" 
                          />
                        </div>
                        <div className="form-group">
                          <label>Modify Qnp to Qhact</label>
                          <input 
                            type="file" 
                            onChange={(e) => handleFileChange(e, 'qhactFile')}
                            accept=".pdf,.xlsx,.xls" 
                          />
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Upload Qhmod</label>
                          <input 
                            type="file" 
                            onChange={(e) => handleFileChange(e, 'qhmodFile')}
                            accept=".pdf,.xlsx,.xls" 
                          />
                        </div>
                      </div>
                    </div>

                    <div className="form-submit-section">
                      <button type="submit" className="submit-btn" disabled={loading}>
                        {loading ? 'Submitting...' : 'Submit Energy Optimization Project'}
                      </button>
                    </div>
                  </form>
                </div>
              </>
            )}
          </div>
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
              Your energy optimization project has been successfully submitted. Here's a summary of your submission:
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
                  <strong>Project Type:</strong> {submittedData.projectType}
                </div>
                <div>
                  <strong>Submission ID:</strong> #{submittedData.id}
                </div>
              </div>
              
              <div style={{ borderTop: '1px solid #dee2e6', paddingTop: '15px', marginBottom: '15px' }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#495057' }}>Process Parameters</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div><strong>DA Tank Height:</strong> {submittedData.daTankHeight || 'Not provided'} m</div>
                  <div><strong>Boiler Drum Height:</strong> {submittedData.boilerDrumHeight || 'Not provided'} m</div>
                  <div><strong>DA Tank Pressure:</strong> {submittedData.daTankPressure || 'Not provided'} Kg/cm²</div>
                  <div><strong>Boiler Drum Pressure:</strong> {submittedData.boilerDrumPressure || 'Not provided'} Kg/cm²</div>
                  <div><strong>Feed Water Temperature:</strong> {submittedData.feedWaterTemp || 'Not provided'} °C</div>
                  <div><strong>Specific Gravity:</strong> {submittedData.specificGravity || 'Not provided'}</div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid #dee2e6', paddingTop: '15px' }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#495057' }}>Name Plate Reading</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div><strong>Flow (Qnp):</strong> {submittedData.flowQnp || 'Not provided'} m³/hr</div>
                  <div><strong>Head (Hnp):</strong> {submittedData.headHnp || 'Not provided'} m</div>
                  <div><strong>BKW:</strong> {submittedData.bkwBkwnp || 'Not provided'} KWH</div>
                  <div><strong>Efficiency:</strong> {submittedData.efficiency || 'Not provided'}%</div>
                </div>
              </div>

              {(submittedData.qhnpFile || submittedData.qhactFile || submittedData.qhmodFile) && (
                <div style={{ borderTop: '1px solid #dee2e6', paddingTop: '15px' }}>
                  <h4 style={{ margin: '0 0 10px 0', color: '#495057' }}>Uploaded Documents</h4>
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    {submittedData.qhnpFile && <li>QHnp Document</li>}
                    {submittedData.qhactFile && <li>Qnp to Qhact Modification Document</li>}
                    {submittedData.qhmodFile && <li>Qhmod Document</li>}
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
                <FaYoutube />
              </a>
              <a href="https://www.youtube.com/@shaftnseal" target="_blank" rel="noopener noreferrer" title="Instagram">
                <FaInstagram />
              </a>
              <a href="https://www.facebook.com/profile.php?id=61578595061965" target="_blank" rel="noopener noreferrer" title="Facebook">
                <FaFacebook />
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

export default EnergyOptimizationForm;
