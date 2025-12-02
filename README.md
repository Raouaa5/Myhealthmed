# MyHealthMed - SOA JSON-RPC (Perfected)

This project demonstrates a clean service-oriented architecture (SOA) using JSON-RPC 2.0 over HTTP.
It includes three services:
- patient (services/patientService.js)
- medication (services/medicationService.js)
- assign (services/assignService.js)

Data is stored as JSON files in `/data` for simplicity (you can swap with a DB later).

## Run locally

1. unzip the project (or work in the folder)
2. install dependencies:
   ```
   npm install
   ```
3. start:
   ```
   npm start
   ```
4. open UI: http://localhost:3000

## JSON-RPC method naming

Use `service.method` format. Examples:
- patient.add { name, age }
- patient.getAll {}
- medication.add { name, dose, time }
- medication.getAll {}
- assign.assign { patientId, medicationId, startDate, endDate, notes }
- assign.getByPatient { patientId }

Responses follow JSON-RPC 2.0 format.

## Notes / Next steps
- Add authentication (JWT)
- Replace JSON files with a DB (SQLite/MySQL/Mongo)
- Add unit tests
- Add logging/validation layers