const patientModel = require('../models/patientModel');

const createPatient = async(req, res)=>{
  try{
    const patient = await patientModel.createPatient(req.body);
    console.log('patient is being inserted.');
    res.status(201).json(patient);
    console.log('patient data inserted successfully.');
  }catch(error){
    console.error('error occurred:', error);
    res.status(500).json({message: error.message});
  }
};

const viewAllPatients = async(req, res)=>{
  try{
    const patients = await patientModel.viewAllPatients();
    console.log('displaying all the patients...');
    res.status(200).json(patients);
    console.log('All patients are displayed successfully.');
  }catch(error){
    res.status(500).json({message: error.message});
    console.log('error occurred:', error);
  }
};

const searchPatient = async(req, res)=>{
  const {name} = req.params;
  try{
    const patients = await patientModel.searchPatient(name);
    console.log('searching patient...');
    if(patients.length===0){
        console.log(`could not found patient:${name}`);
        return res.status(404).json({message:'patient not found!'});
    }
    res.status(200).json(patients);
    console.log('patient found and displayed successfully!');
  }catch(error){
    console.log('error have been occured',error.message);
    res.status(500).json({error:error.message});
  }
};

const updatePatient = async(req, res)=>{
  const {id} = req.params;
  
  try{
    const updatedPatient = await patientModel.updatePatient(id, req.body);
    console.log('updating patient...');
   
    if(!updatedPatient){
        console.log(`could not found patient with an id: ${id}`);
        return res.status(404).json({message:'patient not found!'});
    }
    res.status(200).json(updatedPatient);
    console.log('patient updated successfully.');
  }catch(error){
    console.log('error have been occured',error.message);
    res.status(500).json({error:error.message});
  }
};

const deletePatient = async(req, res)=>{
  const {id} = req.params;
  
  try{
    const deletedPatient = await patientModel.deletePatient(id);
    console.log('deleting patient...');
    if (!deletedPatient) {
      console.log(`could not found patient with an id: ${id}`);
      return res.status(404).json({message: 'Patient not found.'});
    }
    res.status(200).json({message: 'patient deleted successfully.', patient: deletedPatient});
    console.log('patient deleted successfully.');
  }catch(error){
    console.log('error have been occured',error.message);
    res.status(500).json({error:error.message});
  }
};

module.exports = {createPatient, viewAllPatients, searchPatient, updatePatient, deletePatient};