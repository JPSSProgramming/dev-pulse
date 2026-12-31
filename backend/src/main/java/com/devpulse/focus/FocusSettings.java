package com.devpulse.focus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "focus_settings")
public class FocusSettings {

    @Id
    private Integer id;

    @Column(name = "daily_goal_minutes", nullable = false)
    private int dailyGoalMinutes;

    protected FocusSettings() {
    }

    public int getDailyGoalMinutes() {
        return dailyGoalMinutes;
    }

    public void setDailyGoalMinutes(int dailyGoalMinutes) {
        this.dailyGoalMinutes = dailyGoalMinutes;
    }
}
