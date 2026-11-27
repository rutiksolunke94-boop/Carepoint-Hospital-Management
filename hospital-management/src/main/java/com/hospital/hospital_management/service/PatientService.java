
package com.hospital.hospital_management.service;

import com.hospital.hospital_management.Patient;
import com.hospital.hospital_management.repository.PatientRepository;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    // Get all patients
    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    // Get patient by ID
    public Optional<Patient> getPatientById(int id) {
        return patientRepository.findById(id);
    }

    // Add patient
    public Patient addPatient(Patient patient) {
        return patientRepository.save(patient);
    }

    // Update patient
    public Patient updatePatient(int id, Patient patient) {
        patient.setPatientId(id);
        return patientRepository.save(patient);
    }

    // Delete patient
    public void deletePatient(int id) {
        patientRepository.deleteById(id);
    }
}
