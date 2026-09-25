
const express = require("express");
const router = express.Router();

const patientController = require("../controllers/patientController");

// CREATE patient
router.post("/", patientController.createPatient);

// GET all patients
router.get("/", patientController.viewAllPatients);

// SEARCH patient
router.get("/search/:name", patientController.searchPatient);

// UPDATE patient
router.put("/:id", patientController.updatePatient);

// DELETE patient
router.delete("/:id", patientController.deletePatient);

module.exports = router;

