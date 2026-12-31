package com.devpulse.api;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/api-tester")
public class ApiTesterController {

    private final ApiTesterService service;

    public ApiTesterController(ApiTesterService service) {
        this.service = service;
    }

    @GetMapping
    public ApiTesterResponse getData() {
        return service.getData();
    }

    @PostMapping("/saved-requests")
    public ResponseEntity<ApiTesterResponse.SavedRequestResponse> save(
            @Valid @RequestBody SavedApiRequest.SavedRequestRequest request
    ) {
        ApiTesterResponse.SavedRequestResponse saved = service.save(request);
        return ResponseEntity.created(URI.create("/api/api-tester/saved-requests/" + saved.id())).body(saved);
    }

    @DeleteMapping("/saved-requests/{id}")
    public ResponseEntity<Void> deleteSaved(@PathVariable UUID id) {
        service.deleteSaved(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/history")
    public ResponseEntity<ApiTesterResponse.HistoryEntryResponse> addHistory(
            @Valid @RequestBody ApiRequestHistory.ApiRequestHistoryRequest request
    ) {
        return ResponseEntity.ok(service.addHistory(request));
    }

    @DeleteMapping("/history")
    public ResponseEntity<Void> clearHistory() {
        service.clearHistory();
        return ResponseEntity.noContent().build();
    }
}
