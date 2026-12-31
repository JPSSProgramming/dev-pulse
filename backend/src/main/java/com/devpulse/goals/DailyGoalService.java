package com.devpulse.goals;

import com.devpulse.common.ResourceNotFoundException;
import com.devpulse.common.UtcTime;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DailyGoalService {

    private final DailyGoalRepository repository;

    public DailyGoalService(DailyGoalRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<GoalResponse> findAll() {
        return repository.findAllByOrderByDueDateAscCreatedAtDesc().stream()
                .map(GoalResponse::from)
                .toList();
    }

    @Transactional
    public GoalResponse create(GoalRequest request) {
        validateProgress(request);
        return GoalResponse.from(repository.save(new DailyGoal(UUID.randomUUID(), request, UtcTime.now())));
    }

    @Transactional
    public GoalResponse update(UUID id, GoalRequest request) {
        validateProgress(request);
        DailyGoal goal = findEntity(id);
        goal.update(request, UtcTime.now());
        return GoalResponse.from(goal);
    }

    @Transactional
    public void delete(UUID id) {
        repository.delete(findEntity(id));
    }

    private DailyGoal findEntity(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Goal", id));
    }

    private void validateProgress(GoalRequest request) {
        if (request.currentProgress() > request.target()) {
            throw new IllegalArgumentException("currentProgress cannot exceed target");
        }
    }
}
