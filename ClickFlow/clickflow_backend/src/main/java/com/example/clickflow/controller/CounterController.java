
package com.example.clickflow.controller;

import com.example.clickflow.entity.Counter;
import com.example.clickflow.service.CounterService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/counter")
@CrossOrigin(origins = "http://localhost:5173")
public class CounterController {

    private final CounterService counterService;

    public CounterController(CounterService counterService) {
        this.counterService = counterService;
    }

    @GetMapping
    public Counter getCounter() {

        return counterService.getCounter();
    }

    @PostMapping("/increment")
    public Counter incrementCounter() {

        return counterService.incrementCounter();
    }
}
