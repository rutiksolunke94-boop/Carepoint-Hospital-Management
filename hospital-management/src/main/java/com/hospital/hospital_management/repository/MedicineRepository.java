
package com.hospital.hospital_management.repository;

import com.hospital.hospital_management.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MedicineRepository
        extends JpaRepository<Medicine, Integer> {
}
