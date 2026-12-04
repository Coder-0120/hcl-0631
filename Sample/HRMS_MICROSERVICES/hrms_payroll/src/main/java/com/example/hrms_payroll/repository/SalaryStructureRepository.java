package com.example.hrms_payroll.repository;
import java.util.Optional;

import com.example.hrms_payroll.entity.SalaryStructure;
import org.springframework.data.jpa.repository.JpaRepository;



public interface SalaryStructureRepository
        extends JpaRepository<SalaryStructure, Long> {

    Optional<SalaryStructure> findByEmployeeId(Long employeeId);
}