const path = require('path');
const helper = require('./fileHelper');
const FILE = path.join(__dirname,'..','data','medications.json');

module.exports = {
  async getAll() {
    return helper.read(FILE);
  },

  async add({ name, dose, time }) {
    if (!name) throw { code: -32602, message: 'Invalid params: name required' };
    const meds = helper.read(FILE);
    const id = Date.now();
    const med = { id, name, dose: dose||'', time: time||'', createdAt: new Date().toISOString() };
    meds.push(med);
    helper.write(FILE, meds);
    return med;
  },

  async remove({ id }) {
    if (typeof id !== 'number') throw { code: -32602, message: 'Invalid params: id (number) required' };
    const meds = helper.read(FILE);
    const filtered = meds.filter(m => m.id !== id);
    if (filtered.length === meds.length) throw { code: -32601, message: 'Medication not found' };
    helper.write(FILE, filtered);
    return { success: true };
  }
};