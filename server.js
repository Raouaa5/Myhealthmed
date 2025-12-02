/**
 * MyHealthMed - Gateway (JSON-RPC router)
 * Routes JSON-RPC methods to service modules
 */
const express = require('express');
const cors = require('cors');
const path = require('path');

const patientService = require('./services/patientService');
const medicationService = require('./services/medicationService');
const assignService = require('./services/assignService');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname,'public')));

function jsonRpcError(res, id, code, message) {
  res.json({ jsonrpc: "2.0", error: { code, message }, id: id === undefined ? null : id });
}

app.post('/rpc', async (req, res) => {
  const { jsonrpc, method, params, id } = req.body;
  if (jsonrpc !== '2.0' || typeof method !== 'string') {
    return jsonRpcError(res, id, -32600, 'Invalid Request');
  }

  try {
    const [serviceName, fnName] = method.split('.');
    let result;

    if (serviceName === 'patient') {
      if (!patientService[fnName]) throw { code:-32601, message: 'Method not found' };
      result = await patientService[fnName](params || {});
    } else if (serviceName === 'medication') {
      if (!medicationService[fnName]) throw { code:-32601, message: 'Method not found' };
      result = await medicationService[fnName](params || {});
    } else if (serviceName === 'assign') {
      if (!assignService[fnName]) throw { code:-32601, message: 'Method not found' };
      result = await assignService[fnName](params || {});
    } else {
      throw { code: -32601, message: 'Service not found' };
    }

    res.json({ jsonrpc: "2.0", result, id });
  } catch (err) {
    // if error is in JSON-RPC format (has code/message) return it; else internal error
    if (err && typeof err.code === 'number' && err.message) {
      return res.json({ jsonrpc: "2.0", error: { code: err.code, message: err.message }, id });
    }
    console.error('Internal error:', err);
    return jsonRpcError(res, id, -32603, 'Internal error');
  }
});

// quick GET on /rpc to explain usage
app.get('/rpc', (req, res) => {
  res.send('MyHealthMed JSON-RPC endpoint. Send POST requests to /rpc with JSON-RPC 2.0 payloads.');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`MyHealthMed gateway running on http://localhost:${PORT}`));