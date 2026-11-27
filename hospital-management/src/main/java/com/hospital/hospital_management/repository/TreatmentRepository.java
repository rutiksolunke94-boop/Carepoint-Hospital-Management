
package com.hospital.hospital_management.repository;

import com.hospital.hospital_management.Treatment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TreatmentRepository
        extends JpaRepository<Treatment, Integer> {
}
