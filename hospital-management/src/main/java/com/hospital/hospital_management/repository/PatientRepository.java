
package com.hospital.hospital_management.repository;

import com.hospital.hospital_management.Patient;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PatientRepository
        extends JpaRepository<Patient, Integer> {

}
