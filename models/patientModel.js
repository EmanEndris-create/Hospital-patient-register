const pool = require('../database/db');

const createPatient = async(patientData) => {
  const { fs_name, ls_name, age, gender, phone, disease, appointment } = patientData;
  const insertCmd = `INSERT INTO patients (fs_name, ls_name, age, gender, phone, disease, appointment)
VALUES ($1, $2, $3, $4, $5, $6, $7)
RETURNING *`;
  const insertData = [fs_name, ls_name, age, gender, phone, disease, appointment];

  const result = await pool.query(insertCmd, insertData);
  return result.rows[0];
};

const viewAllPatients = async()=>{
  const viewAllCmd = `SELECT * FROM patients`;
  const result = await pool.query(viewAllCmd);

  return result.rows;
};

const searchPatient = async(name)=>{
  const searchCmd = `SELECT * FROM patients WHERE fs_name ILIKE $1 OR ls_name ILIKE $1`;

  const result = await pool.query(searchCmd, [`%${name}%`]);
  return result.rows;
};

const updatePatient = async(id, patientData)=>{
  const {fs_name, ls_name, age, gender, phone, disease, appointment} = patientData;
  const updateCmd = `UPDATE patients 
  SET fs_name=$1, ls_name=$2, age=$3, gender=$4, phone=$5, disease=$6, appointment=$7
  WHERE id=$8
  RETURNING *`;
  const updateData = [fs_name, ls_name, age, gender, phone, disease, appointment, id];

  const result = await pool.query(updateCmd, updateData);
  return result.rows[0];
};

const deletePatient = async(id)=>{
  const deleteCmd = `DELETE FROM patients WHERE id=$1
  RETURNING *;`;
  const result = await pool.query(deleteCmd, [id]);
  return result.rows[0];
};

module.exports = {createPatient, viewAllPatients, searchPatient, updatePatient, deletePatient};