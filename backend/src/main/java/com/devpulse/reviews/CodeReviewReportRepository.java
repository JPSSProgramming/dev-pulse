package com.devpulse.reviews;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CodeReviewReportRepository extends JpaRepository<CodeReviewReport, UUID> {

    List<CodeReviewReport> findAllByOrderByCreatedAtDesc();
}
