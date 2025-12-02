const path = require('path');
const helper = require('./fileHelper');
const FILE = path.join(__dirname,'..','data','patients.json');

module.exports = {
  async getAll() {
    return helper.read(FILE);
  },

  async add({ name, age }) {
    if (!name) throw { code: -32602, message: 'Invalid params: name required' };
    const patients = helper.read(FILE);
    const id = Date.now();
    const p = { id, name, age: age||null, createdAt: new Date().toISOString(), prescriptions: [] };
    patients.push(p);
    helper.write(FILE, patients);
    return p;
  },

  async remove({ id }) {
    if (typeof id !== 'number') throw { code: -32602, message: 'Invalid params: id (number) required' };
    const patients = helper.read(FILE);
    const filtered = patients.filter(p => p.id !== id);
    if (filtered.length === patients.length) throw { code: -32601, message: 'Patient not found' };
    helper.write(FILE, filtered);
    return { success: true };
  }
};