package com.devpulse.upgrade;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/app-upgrade")
public class AppUpgradeWorkspaceController {

    private final AppUpgradeWorkspaceService service;

    public AppUpgradeWorkspaceController(AppUpgradeWorkspaceService service) {
        this.service = service;
    }

    @GetMapping
    public AppUpgradeData getData() {
        return service.getData();
    }

    @PutMapping
    public AppUpgradeData save(@Valid @RequestBody AppUpgradeData request) {
        return service.save(request);
    }

    @DeleteMapping
    public ResponseEntity<Void> clear() {
        service.clear();
        return ResponseEntity.noContent().build();
    }
}
