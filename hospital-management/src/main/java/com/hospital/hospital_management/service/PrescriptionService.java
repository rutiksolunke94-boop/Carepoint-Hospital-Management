
package com.hospital.hospital_management.service;

import com.hospital.hospital_management.Prescription;
import com.hospital.hospital_management.repository.PrescriptionRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;

    public PrescriptionService(PrescriptionRepository prescriptionRepository) {
        this.prescriptionRepository = prescriptionRepository;
    }

    public List<Prescription> getAllPrescriptions() {
        return prescriptionRepository.findAll();
    }

    public Optional<Prescription> getPrescriptionById(int id) {
        return prescriptionRepository.findById(id);
    }

    public Prescription addPrescription(Prescription prescription) {
        return prescriptionRepository.save(prescription);
    }

    public Prescription updatePrescription(int id, Prescription prescription) {
        prescription.setPrescriptionId(id);
        return prescriptionRepository.save(prescription);
    }

    public void deletePrescription(int id) {
        prescriptionRepository.deleteById(id);
    }
}
