
package com.hospital.hospital_management.service;

import com.hospital.hospital_management.Treatment;
import com.hospital.hospital_management.repository.TreatmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TreatmentService {

    private final TreatmentRepository treatmentRepository;

    public TreatmentService(TreatmentRepository treatmentRepository) {
        this.treatmentRepository = treatmentRepository;
    }

    public List<Treatment> getAllTreatments() {
        return treatmentRepository.findAll();
    }

    public Optional<Treatment> getTreatmentById(int id) {
        return treatmentRepository.findById(id);
    }

    public Treatment addTreatment(Treatment treatment) {
        return treatmentRepository.save(treatment);
    }

    public Treatment updateTreatment(int id, Treatment treatment) {
        treatment.setTreatmentId(id);
        return treatmentRepository.save(treatment);
    }

    public void deleteTreatment(int id) {
        treatmentRepository.deleteById(id);
    }
}
