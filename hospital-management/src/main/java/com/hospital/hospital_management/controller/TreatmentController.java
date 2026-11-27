
package com.hospital.hospital_management.controller;

import com.hospital.hospital_management.Treatment;
import com.hospital.hospital_management.service.TreatmentService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/treatments")
@CrossOrigin(origins = "*")
public class TreatmentController {

    private final TreatmentService treatmentService;

    public TreatmentController(TreatmentService treatmentService) {
        this.treatmentService = treatmentService;
    }

    @GetMapping
    public List<Treatment> getAllTreatments() {
        return treatmentService.getAllTreatments();
    }

    @GetMapping("/{id}")
    public Optional<Treatment> getTreatmentById(@PathVariable int id) {
        return treatmentService.getTreatmentById(id);
    }

    @PostMapping
    public Treatment addTreatment(@RequestBody Treatment treatment) {
        return treatmentService.addTreatment(treatment);
    }

    @PutMapping("/{id}")
    public Treatment updateTreatment(
            @PathVariable int id,
            @RequestBody Treatment treatment) {
        return treatmentService.updateTreatment(id, treatment);
    }

    @DeleteMapping("/{id}")
    public String deleteTreatment(@PathVariable int id) {
        treatmentService.deleteTreatment(id);
        return "Treatment deleted successfully";
    }
}
