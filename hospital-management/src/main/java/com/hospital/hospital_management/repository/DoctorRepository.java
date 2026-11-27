
package com.hospital.hospital_management.repository;

import com.hospital.hospital_management.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DoctorRepository
        extends JpaRepository<Doctor, Integer> {
}
