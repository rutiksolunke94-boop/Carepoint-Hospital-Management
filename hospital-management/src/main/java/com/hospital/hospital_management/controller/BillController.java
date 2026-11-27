
package com.hospital.hospital_management.controller;

import com.hospital.hospital_management.Bill;
import com.hospital.hospital_management.service.BillService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/bills")
@CrossOrigin(origins = "*")
public class BillController {

    private final BillService billService;

    public BillController(BillService billService) {
        this.billService = billService;
    }

    @GetMapping
    public List<Bill> getAllBills() {
        return billService.getAllBills();
    }

    @GetMapping("/{id}")
    public Optional<Bill> getBillById(@PathVariable int id) {
        return billService.getBillById(id);
    }

    @PostMapping
    public Bill addBill(@RequestBody Bill bill) {
        return billService.addBill(bill);
    }

    @PutMapping("/{id}")
    public Bill updateBill(@PathVariable int id, @RequestBody Bill bill) {
        bill.setBillId(id);
        return billService.updateBill(id, bill);
    }

    @DeleteMapping("/{id}")
    public String deleteBill(@PathVariable int id) {
        billService.deleteBill(id);
        return "Bill deleted successfully";
    }
}
