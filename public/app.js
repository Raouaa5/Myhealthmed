const RPC = '/rpc';
let rpcId = 1;

async function rpc(method, params = {}) {
  const res = await fetch(RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', method, params, id: rpcId++ })
  });
  return res.json();
}

/* UI helpers */
function el(id) { return document.getElementById(id) }
function showOut(obj) { el('out').textContent = JSON.stringify(obj, null, 2) }

/* ----------- PRESCRIPTION PRETTY DISPLAY ----------- */

function showPrescriptions(list) {
  const out = el('out');
  out.innerHTML = '';

  if (!list || list.length === 0) {
    out.innerHTML = `<div class="empty">Aucune prescription trouvée pour ce patient.</div>`;
    return;
  }

  list.forEach(p => {
    const card = document.createElement('div');
    card.className = 'presc-card';
    card.innerHTML = `
      <h4>💊 Médicament ID : ${p.medicationId}</h4>
      <p><strong>📅 Début :</strong> ${p.startDate || '---'}</p>
      <p><strong>📅 Fin :</strong> ${p.endDate || '---'}</p>
      <p><strong>📝 Notes :</strong> ${p.notes || 'Aucune'}</p>
    `;
    out.appendChild(card);
  });
}

/* ----------- LOAD LISTS ----------- */

async function loadMeds() {
  const r = await rpc('medication.getAll');
  const meds = r.result || [];
  const ul = el('medList'); 
  ul.innerHTML = '';

  meds.forEach(m => {
    const li = document.createElement('li');
    li.innerHTML = `
      <div>
        <strong>${m.name}</strong><br>
        <small>${m.dose} • ${m.time}</small>
      </div>
      <div>${m.id}</div>
    `;
    ul.appendChild(li);
  });
}

async function loadPatients() {
  const r = await rpc('patient.getAll');
  const pats = r.result || [];
  const ul = el('patList'); 
  ul.innerHTML = '';

  pats.forEach(p => {
    const li = document.createElement('li');
    li.innerHTML = `
      <div>
        <strong>${p.name}</strong><br>
        <small>Age: ${p.age || 'N/A'}</small>
      </div>
      <div>${p.id}</div>
    `;
    ul.appendChild(li);
  });
}

/* ----------- ACTIONS ----------- */

el('btnAddMed').addEventListener('click', async () => {
  const name = el('medName').value.trim();
  const dose = el('medDose').value.trim();
  const time = el('medTime').value.trim();

  if (!name || !dose || !time) return alert('Fill all medication fields');

  const res = await rpc('medication.add', { name, dose, time });
  showOut(res);

  el('medName').value = '';
  el('medDose').value = '';
  el('medTime').value = '';

  loadMeds();
});

el('btnAddPat').addEventListener('click', async () => {
  const name = el('patName').value.trim();
  const age = parseInt(el('patAge').value) || null;

  if (!name) return alert('Fill patient name');

  const res = await rpc('patient.add', { name, age });
  showOut(res);

  el('patName').value = '';
  el('patAge').value = '';

  loadPatients();
});

el('btnAssign').addEventListener('click', async () => {
  const patientId = parseInt(el('assignPatientId').value);
  const medicationId = parseInt(el('assignMedId').value);
  const startDate = el('assignStart').value || null;
  const endDate = el('assignEnd').value || null;
  const notes = el('assignNotes').value || '';

  if (!patientId || !medicationId) return alert('IDs required (numbers)');

  const res = await rpc('assign.assign', { patientId, medicationId, startDate, endDate, notes });
  showOut(res);
});

el('btnViewPresc').addEventListener('click', async () => {
  const patientId = parseInt(el('viewPatientId').value);
  if (!patientId) return alert('Enter patient ID');

  const res = await rpc('assign.getByPatient', { patientId });
  showPrescriptions(res.result);
});

/* initial load */
loadMeds();
loadPatients();
