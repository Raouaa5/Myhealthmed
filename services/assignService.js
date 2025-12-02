const path = require('path');
const helper = require('./fileHelper');
const PATIENTS = path.join(__dirname,'..','data','patients.json');
const MEDS = path.join(__dirname,'..','data','medications.json');

module.exports = {
  async assign({ patientId, medicationId, startDate, endDate, notes }) {
    if (typeof patientId !== 'number' || typeof medicationId !== 'number')
      throw { code: -32602, message: 'Invalid params: patientId and medicationId required as numbers' };

    const patients = helper.read(PATIENTS);
    const meds = helper.read(MEDS);

    const patient = patients.find(p => p.id === patientId);
    if (!patient) throw { code: -32601, message: 'Patient not found' };
    const med = meds.find(m => m.id === medicationId);
    if (!med) throw { code: -32601, message: 'Medication not found' };

    const presc = {
      id: Date.now(),
      medicationId,
      medicationName: med.name,
      startDate: startDate||null,
      endDate: endDate||null,
      notes: notes||'',
      assignedAt: new Date().toISOString()
    };

    patient.prescriptions = patient.prescriptions || [];
    patient.prescriptions.push(presc);
    helper.write(PATIENTS, patients);
    return presc;
  },

  async getByPatient({ patientId }) {
    if (typeof patientId !== 'number') throw { code: -32602, message: 'Invalid params: patientId (number) required' };
    const patients = helper.read(PATIENTS);
    const patient = patients.find(p => p.id === patientId);
    if (!patient) throw { code: -32601, message: 'Patient not found' };
    return patient.prescriptions || [];
  }
};