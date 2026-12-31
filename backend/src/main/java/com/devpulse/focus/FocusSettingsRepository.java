package com.devpulse.focus;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FocusSettingsRepository extends JpaRepository<FocusSettings, Integer> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select settings from FocusSettings settings where settings.id = :id")
    java.util.Optional<FocusSettings> findByIdForUpdate(@Param("id") Integer id);
}
