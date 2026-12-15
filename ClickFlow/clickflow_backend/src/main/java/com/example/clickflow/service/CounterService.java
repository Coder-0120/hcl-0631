
package com.example.clickflow.service;

import com.example.clickflow.entity.Counter;
import com.example.clickflow.repository.CounterRepository;
import org.springframework.stereotype.Service;

@Service
public class CounterService {

    private final CounterRepository counterRepository;

    public CounterService(CounterRepository counterRepository) {
        this.counterRepository = counterRepository;
    }

    public Counter getCounter() {

        return counterRepository.findById(1L)
                .orElseGet(() ->
                        counterRepository.save(new Counter(0))
                );
    }

    public Counter incrementCounter() {

        Counter counter = getCounter();

        counter.setCount(counter.getCount() + 1);

        return counterRepository.save(counter);
    }
}
