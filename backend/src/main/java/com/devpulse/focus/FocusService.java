package com.devpulse.focus;

import com.devpulse.common.ResourceNotFoundException;
import com.devpulse.common.ConflictException;
import com.devpulse.common.UtcTime;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FocusService {

    private static final int SETTINGS_ID = 1;

    private final FocusTaskRepository taskRepository;
    private final FocusSessionRepository sessionRepository;
    private final FocusSettingsRepository settingsRepository;

    public FocusService(
            FocusTaskRepository taskRepository,
            FocusSessionRepository sessionRepository,
            FocusSettingsRepository settingsRepository
    ) {
        this.taskRepository = taskRepository;
        this.sessionRepository = sessionRepository;
        this.settingsRepository = settingsRepository;
    }

    @Transactional(readOnly = true)
    public FocusDataResponse getData() {
        List<FocusDataResponse.TaskResponse> tasks = taskRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(FocusDataResponse.TaskResponse::from)
                .toList();
        List<FocusDataResponse.SessionResponse> sessions =
                sessionRepository.findAllByEndedAtIsNotNullOrderByStartedAtDesc().stream()
                        .map(FocusDataResponse.SessionResponse::from)
                        .toList();
        FocusDataResponse.ActiveSessionResponse active = sessionRepository
                .findFirstByEndedAtIsNullOrderByStartedAtDesc()
                .map(FocusDataResponse.ActiveSessionResponse::from)
                .orElse(null);
        return new FocusDataResponse(tasks, sessions, active, getSettings().getDailyGoalMinutes());
    }

    @Transactional
    public FocusDataResponse.TaskResponse createTask(FocusTaskRequest request) {
        FocusTask task = new FocusTask(UUID.randomUUID(), request.title(), request.plannedMinutes(), UtcTime.now());
        return FocusDataResponse.TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public void deleteTask(UUID id) {
        if (!taskRepository.existsById(id)) {
            throw new ResourceNotFoundException("Focus task", id);
        }
        sessionRepository.findFirstByEndedAtIsNullOrderByStartedAtDesc()
                .filter(session -> id.equals(session.getTaskId()))
                .ifPresent(session -> {
                    throw new ConflictException("Cannot delete the task for an active focus session");
                });
        taskRepository.deleteById(id);
    }

    @Transactional
    public int updateDailyGoal(int minutes) {
        FocusSettings settings = getSettings();
        settings.setDailyGoalMinutes(minutes);
        return settings.getDailyGoalMinutes();
    }

    @Transactional
    public FocusDataResponse.ActiveSessionResponse startSession(FocusSessionRequest request) {
        settingsRepository.findByIdForUpdate(SETTINGS_ID)
                .orElseThrow(() -> new IllegalStateException("Focus settings have not been initialized"));
        if (sessionRepository.findFirstByEndedAtIsNullOrderByStartedAtDesc().isPresent()) {
            throw new ConflictException("A focus session is already active");
        }
        UUID taskId = request == null ? null : request.taskId();
        FocusTask task = taskId == null ? null : taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Focus task", taskId));
        String title = task == null ? "" : task.getTitle();
        return FocusDataResponse.ActiveSessionResponse.from(
                sessionRepository.save(new FocusSession(UUID.randomUUID(), taskId, title, UtcTime.now()))
        );
    }

    @Transactional
    public FocusDataResponse.ActiveSessionResponse pauseSession(UUID id) {
        FocusSession session = findActiveSession(id);
        session.pause(UtcTime.now());
        return FocusDataResponse.ActiveSessionResponse.from(session);
    }

    @Transactional
    public FocusDataResponse.ActiveSessionResponse resumeSession(UUID id) {
        FocusSession session = findActiveSession(id);
        session.resume(UtcTime.now());
        return FocusDataResponse.ActiveSessionResponse.from(session);
    }

    @Transactional
    public FocusDataResponse.SessionResponse completeSession(UUID id) {
        FocusSession session = findActiveSession(id);
        session.complete(UtcTime.now());
        return FocusDataResponse.SessionResponse.from(session);
    }

    private FocusSession findActiveSession(UUID id) {
        FocusSession session = sessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Focus session", id));
        if (!session.isActive()) {
            throw new ConflictException("The focus session is already completed");
        }
        return session;
    }

    private FocusSettings getSettings() {
        return settingsRepository.findById(SETTINGS_ID)
                .orElseThrow(() -> new IllegalStateException("Focus settings have not been initialized"));
    }
}
