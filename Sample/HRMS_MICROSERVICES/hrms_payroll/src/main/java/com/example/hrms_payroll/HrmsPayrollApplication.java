package com.example.hrms_payroll;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableFeignClients(basePackages = "com.example.hrms_payroll.client")

public class HrmsPayrollApplication {

	public static void main(String[] args) {
		SpringApplication.run(HrmsPayrollApplication.class, args);
		System.out.println("Hello from Payroll");
	}

}
