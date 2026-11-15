package com.devpulse.backend.service;

import com.devpulse.backend.model.Task;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TaskService {

    public List<Task> getAllTasks() {
        return List.of(
                new Task(1L, "Learn Java", false),
                new Task(2L, "Learn Spring Boot", false),
                new Task(3L, "Build React UI", true)
        );
    }
}
