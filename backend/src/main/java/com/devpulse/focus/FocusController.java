package com.devpulse.focus;

import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/focus")
public class FocusController {

    private final FocusService service;

    public FocusController(FocusService service) {
        this.service = service;
    }

    @GetMapping
    public FocusDataResponse getData() {
        return service.getData();
    }

    @PostMapping("/tasks")
    public ResponseEntity<FocusDataResponse.TaskResponse> createTask(
            @Valid @RequestBody FocusTaskRequest request
    ) {
        return ResponseEntity.ok(service.createTask(request));
    }

    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable UUID id) {
        service.deleteTask(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/daily-goal")
    public FocusDataResponse.DailyGoalResponse updateDailyGoal(
            @Valid @RequestBody DailyFocusGoalRequest request
    ) {
        return new FocusDataResponse.DailyGoalResponse(service.updateDailyGoal(request.dailyGoalMinutes()));
    }

    @PostMapping("/sessions")
    public ResponseEntity<FocusDataResponse.ActiveSessionResponse> startSession(
            @RequestBody(required = false) FocusSessionRequest request
    ) {
        return ResponseEntity.ok(service.startSession(request));
    }

    @PostMapping("/sessions/{id}/pause")
    public FocusDataResponse.ActiveSessionResponse pauseSession(@PathVariable UUID id) {
        return service.pauseSession(id);
    }

    @PostMapping("/sessions/{id}/resume")
    public FocusDataResponse.ActiveSessionResponse resumeSession(@PathVariable UUID id) {
        return service.resumeSession(id);
    }

    @PostMapping("/sessions/{id}/complete")
    public FocusDataResponse.SessionResponse completeSession(@PathVariable UUID id) {
        return service.completeSession(id);
    }
}
