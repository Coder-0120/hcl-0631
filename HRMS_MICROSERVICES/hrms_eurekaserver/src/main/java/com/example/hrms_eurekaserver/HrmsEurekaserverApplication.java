package com.example.hrms_eurekaserver;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer;

@SpringBootApplication
@EnableEurekaServer
public class HrmsEurekaserverApplication {

	public static void main(String[] args) {
		SpringApplication.run(HrmsEurekaserverApplication.class, args);
		System.out.println("Hello from Eureka Server");
	}

}
