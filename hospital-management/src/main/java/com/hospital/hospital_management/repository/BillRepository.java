
package com.hospital.hospital_management.repository;

import com.hospital.hospital_management.Bill;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BillRepository
        extends JpaRepository<Bill, Integer> {
}
