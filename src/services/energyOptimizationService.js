const API_BASE_URL = 'http://localhost:8000/api/pump-spares';

export const energyOptimizationService = {
  async submitEnergyOptimization(formData) {
    try {
      const response = await fetch(`${API_BASE_URL}/submit-energy-optimization/`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit energy optimization project');
      }

      return await response.json();
    } catch (error) {
      console.error('Error submitting energy optimization:', error);
      throw error;
    }
  },

  async getEnergyOptimizationSubmissions() {
    try {
      const response = await fetch(`${API_BASE_URL}/energy-optimization-submissions/`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch energy optimization submissions');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching energy optimization submissions:', error);
      throw error;
    }
  },


  createFormData(formData) {
    const data = new FormData();
    
    if (formData.projectType) data.append('projectType', formData.projectType);
    if (formData.daTankHeight) data.append('daTankHeight', formData.daTankHeight);
    if (formData.boilerDrumHeight) data.append('boilerDrumHeight', formData.boilerDrumHeight);
    if (formData.daTankPressure) data.append('daTankPressure', formData.daTankPressure);
    if (formData.boilerDrumPressure) data.append('boilerDrumPressure', formData.boilerDrumPressure);
    if (formData.feedWaterTemp) data.append('feedWaterTemp', formData.feedWaterTemp);
    if (formData.specificGravity) data.append('specificGravity', formData.specificGravity);
    if (formData.actualFlow24hrs) data.append('actualFlow24hrs', formData.actualFlow24hrs);
    if (formData.actualFlowRequired) data.append('actualFlowRequired', formData.actualFlowRequired);
    if (formData.flowQnp) data.append('flowQnp', formData.flowQnp);
    if (formData.headHnp) data.append('headHnp', formData.headHnp);
    if (formData.bkwBkwnp) data.append('bkwBkwnp', formData.bkwBkwnp);
    if (formData.efficiency) data.append('efficiency', formData.efficiency);
    
    if (formData.qhnpFile) data.append('qhnpFile', formData.qhnpFile);
    if (formData.qhactFile) data.append('qhactFile', formData.qhactFile);
    if (formData.qhmodFile) data.append('qhmodFile', formData.qhmodFile);
    
    return data;
  }
};

export default energyOptimizationService;
