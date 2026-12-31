package com.devpulse.workspace;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record WorkspaceFolderRequest(
        @NotBlank @Size(max = 120) String name,
        UUID parentId
) {
}
