package com.devpulse.common;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

public final class UtcTime {

    private UtcTime() {
    }

    public static Instant now() {
        return Instant.now().truncatedTo(ChronoUnit.MILLIS);
    }
}
