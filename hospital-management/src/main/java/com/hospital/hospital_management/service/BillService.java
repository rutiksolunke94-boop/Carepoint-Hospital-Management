
package com.hospital.hospital_management.service;

import com.hospital.hospital_management.Bill;
import com.hospital.hospital_management.repository.BillRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BillService {

    private final BillRepository billRepository;

    public BillService(BillRepository billRepository) {
        this.billRepository = billRepository;
    }

    public List<Bill> getAllBills() {
        return billRepository.findAll();
    }

    public Optional<Bill> getBillById(int id) {
        return billRepository.findById(id);
    }

    public Bill addBill(Bill bill) {
        return billRepository.save(bill);
    }

    public Bill updateBill(int id, Bill bill) {
        bill.setBillId(id);
        return billRepository.save(bill);
    }

    public void deleteBill(int id) {
        billRepository.deleteById(id);
    }
}
