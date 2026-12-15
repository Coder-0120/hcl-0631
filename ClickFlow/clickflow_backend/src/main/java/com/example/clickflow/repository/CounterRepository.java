
package com.example.clickflow.repository;

import com.example.clickflow.entity.Counter;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CounterRepository
        extends JpaRepository<Counter, Long> {

}
