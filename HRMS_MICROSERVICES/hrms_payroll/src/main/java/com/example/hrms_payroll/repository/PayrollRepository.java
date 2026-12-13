package com.example.hrms_payroll.repository;
import java.util.List;
import java.util.Optional;
import com.example.hrms_payroll.entity.Payroll;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PayrollRepository
        extends JpaRepository<Payroll, Long> {

    Optional<Payroll> findByEmployeeIdAndMonthAndYear(
            Long employeeId, int month, int year
    );

    List<Payroll> findByEmployeeId(Long employeeId);
}