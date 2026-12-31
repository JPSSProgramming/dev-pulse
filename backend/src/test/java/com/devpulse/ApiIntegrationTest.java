package com.devpulse;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void healthEndpointReportsUp() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void goalsCanBeCreatedListedUpdatedAndDeleted() throws Exception {
        String createRequest = """
                {
                  "title": "Ship backend",
                  "titleKey": null,
                  "description": "Implement the API",
                  "dueDate": "2026-12-31",
                  "deadline": "",
                  "priority": "high",
                  "category": "code",
                  "status": "pending",
                  "target": 3,
                  "currentProgress": 0,
                  "archived": false
                }
                """;

        String response = mockMvc.perform(post("/api/goals")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createRequest))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.statusHistory", hasSize(1)))
                .andReturn()
                .getResponse()
                .getContentAsString();

        String id = com.jayway.jsonpath.JsonPath.read(response, "$.id");
        mockMvc.perform(get("/api/goals"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Ship backend"));

        mockMvc.perform(put("/api/goals/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createRequest.replace("\"pending\"", "\"inProgress\"")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statusHistory", hasSize(2)));

        mockMvc.perform(delete("/api/goals/{id}", id))
                .andExpect(status().isNoContent());
    }

    @Test
    void goalRejectsProgressAboveTarget() throws Exception {
        mockMvc.perform(post("/api/goals")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Invalid progress",
                                  "description": "",
                                  "dueDate": "2026-12-31",
                                  "deadline": "",
                                  "priority": "medium",
                                  "category": "code",
                                  "status": "inProgress",
                                  "target": 1,
                                  "currentProgress": 2,
                                  "archived": false
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("currentProgress cannot exceed target"));
    }

    @Test
    void focusSessionEnforcesSingleActiveSessionAndCanComplete() throws Exception {
        String response = mockMvc.perform(post("/api/focus/sessions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paused").value(false))
                .andReturn()
                .getResponse()
                .getContentAsString();

        String id = com.jayway.jsonpath.JsonPath.read(response, "$.id");
        String startedAt = com.jayway.jsonpath.JsonPath.read(response, "$.startedAt");

        mockMvc.perform(post("/api/focus/sessions"))
                .andExpect(status().isConflict());
        mockMvc.perform(post("/api/focus/sessions/{id}/pause", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paused").value(true));
        mockMvc.perform(post("/api/focus/sessions/{id}/resume", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paused").value(false));
        mockMvc.perform(post("/api/focus/sessions/{id}/complete", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.endedAt").exists())
                .andExpect(jsonPath("$.startedAt").value(startedAt));
        mockMvc.perform(get("/api/focus"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activeSession").doesNotExist())
                .andExpect(jsonPath("$.sessions", hasSize(1)));
    }

    @Test
    void workspaceStoresDocumentsFoldersAndSafeResourceLinks() throws Exception {
        String folderResponse = mockMvc.perform(post("/api/workspace/folders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Projects","parentId":null}
                                """))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        String folderId = com.jayway.jsonpath.JsonPath.read(folderResponse, "$.id");

        mockMvc.perform(post("/api/workspace/documents")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title":"DevPulse spec",
                                  "type":"Technical Specification",
                                  "status":"In Progress",
                                  "content":"Workspace API",
                                  "folderId":"%s",
                                  "tags":["Spring Boot","Architecture"],
                                  "favorite":true,
                                  "archived":false,
                                  "deleted":false,
                                  "project":"DevPulse"
                                }
                                """.formatted(folderId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.folderId").value(folderId));

        mockMvc.perform(post("/api/workspace/resources")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title":"Spring docs",
                                  "url":"https://spring.io",
                                  "description":"Framework documentation",
                                  "category":"documentation",
                                  "tags":["Spring Boot"],
                                  "favorite":false
                                }
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/workspace"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.documents", hasSize(1)))
                .andExpect(jsonPath("$.folders", hasSize(1)))
                .andExpect(jsonPath("$.resources", hasSize(1)))
                .andExpect(jsonPath("$.tags", hasSize(2)));
    }

    @Test
    void workspaceRejectsNonHttpResourceLinks() throws Exception {
        mockMvc.perform(post("/api/workspace/resources")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title":"Invalid link",
                                  "url":"file:///etc/passwd",
                                  "description":"",
                                  "category":"other",
                                  "tags":[],
                                  "favorite":false
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(
                        "Resource URL must be an absolute HTTP or HTTPS URL"));
    }

    @Test
    void codeSessionsPersistTheirProjectFiles() throws Exception {
        String response = mockMvc.perform(post("/api/code-sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name":"Mini IDE",
                                  "language":"typescript",
                                  "source":"export const ready = true",
                                  "projectFiles":[
                                    {"path":"src/main.ts","content":"export const ready = true"}
                                  ],
                                  "activeFilePath":"src/main.ts"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.projectFiles", hasSize(1)))
                .andExpect(jsonPath("$.projectFiles[0].path").value("src/main.ts"))
                .andReturn()
                .getResponse()
                .getContentAsString();
        String id = com.jayway.jsonpath.JsonPath.read(response, "$.id");

        mockMvc.perform(get("/api/code-sessions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Mini IDE"))
                .andExpect(jsonPath("$[0].projectFiles[0].content").value("export const ready = true"));

        mockMvc.perform(delete("/api/code-sessions/{id}", id))
                .andExpect(status().isNoContent());
    }

    @Test
    void apiTesterPersistsSavedRequestsAndRedactsCredentialFields() throws Exception {
        mockMvc.perform(post("/api/api-tester/saved-requests")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name":"Public API",
                                  "request":{
                                    "method":"GET",
                                    "url":"https://user:pass@example.com/items?api_key=secret&limit=5",
                                    "query":"token=secret\\npage=2",
                                    "headers":"Authorization: Bearer secret\\nAccept: application/json",
                                    "body":"",
                                    "bodyType":"json"
                                  }
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.request.url").value(
                        "https://example.com/items?api_key=%5Bredacted%5D&limit=5"))
                .andExpect(jsonPath("$.request.query").value("token=%5Bredacted%5D\npage=2"))
                .andExpect(jsonPath("$.request.headers").value("Accept: application/json"));

        mockMvc.perform(post("/api/api-tester/history")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "method":"GET",
                                  "url":"https://example.com/items?token=secret",
                                  "status":200,
                                  "durationMs":25
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.url").value("https://example.com/items?token=%5Bredacted%5D"));

        mockMvc.perform(get("/api/api-tester"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.savedRequests", hasSize(1)))
                .andExpect(jsonPath("$.history", hasSize(1)));
    }

    @Test
    void aiChatHistorySupportsMessagesRenameAndPin() throws Exception {
        String response = mockMvc.perform(post("/api/ai/chats")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Architecture"}
                                """))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        String id = com.jayway.jsonpath.JsonPath.read(response, "$.id");

        mockMvc.perform(post("/api/ai/chats/{id}/messages", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"role":"user","content":"How should the API be structured?"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("user"));
        mockMvc.perform(patch("/api/ai/chats/{id}/title", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Backend design"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Backend design"));
        mockMvc.perform(put("/api/ai/chats/{id}/pin", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"pinned":true}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pinned").value(true));
        mockMvc.perform(get("/api/ai/chats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].messages", hasSize(1)))
                .andExpect(jsonPath("$[0].messages[0].content")
                        .value("How should the API be structured?"));
    }

    @Test
    void codeReviewReportsRoundTripLocalizedFindingMetadata() throws Exception {
        mockMvc.perform(post("/api/code-reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "id":"a55f1868-77a1-4c48-b100-7db92321a491",
                                  "name":"Mini IDE review",
                                  "score":85,
                                  "requirements":[
                                    {"text":"Keep files editable","status":"covered"}
                                  ],
                                  "findings":[
                                    {
                                      "id":"finding-1",
                                      "severity":"medium",
                                      "title":"TODO marker",
                                      "detail":"One unfinished marker",
                                      "titleKey":"workspace.findings.todo.title",
                                      "detailKey":"workspace.findings.todo.detail",
                                      "detailParams":{"count":1},
                                      "line":4
                                    }
                                  ]
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.findings[0].detailParams.count").value(1));

        mockMvc.perform(post("/api/code-reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "id":"a55f1868-77a1-4c48-b100-7db92321a491",
                                  "name":"Mini IDE review",
                                  "score":85,
                                  "requirements":[
                                    {"text":"Keep files editable","status":"covered"}
                                  ],
                                  "findings":[
                                    {
                                      "id":"finding-1",
                                      "severity":"medium",
                                      "title":"TODO marker",
                                      "detail":"One unfinished marker",
                                      "titleKey":"workspace.findings.todo.title",
                                      "detailKey":"workspace.findings.todo.detail",
                                      "detailParams":{"count":1},
                                      "line":4
                                    }
                                  ]
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("a55f1868-77a1-4c48-b100-7db92321a491"));

        mockMvc.perform(get("/api/code-reviews"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].requirements[0].status").value("covered"))
                .andExpect(jsonPath("$[0].findings[0].detailKey")
                        .value("workspace.findings.todo.detail"));

        mockMvc.perform(post("/api/code-reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "id":"a55f1868-77a1-4c48-b100-7db92321a491",
                                  "name":"Different report",
                                  "score":85,
                                  "requirements":[],
                                  "findings":[]
                                }
                                """))
                .andExpect(status().isConflict());
    }

    @Test
    void appUpgradeSnapshotRoundTripsAndCanBeCleared() throws Exception {
        String payload = """
                {
                  "projectName":"Sample app",
                  "githubUrl":"",
                  "files":[
                    {
                      "path":"src/main.ts",
                      "originalContent":"const oldValue = 1",
                      "content":"const newValue = 1",
                      "size":18,
                      "language":"TypeScript",
                      "reviewStatus":"pending"
                    }
                  ],
                  "activeFilePath":"src/main.ts",
                  "targetLanguage":"TypeScript",
                  "migrationDraft":"Review migration",
                  "latestAnalysis":null,
                  "analysisHistory":[],
                  "reviewedRecommendations":[],
                  "validation":{
                    "buildReviewed":false,
                    "testsReviewed":true,
                    "functionalityReviewed":false,
                    "notes":"Tests are pending"
                  }
                }
                """;

        mockMvc.perform(put("/api/app-upgrade")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.files[0].reviewStatus").value("pending"));
        mockMvc.perform(get("/api/app-upgrade"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.projectName").value("Sample app"))
                .andExpect(jsonPath("$.validation.testsReviewed").value(true));
        mockMvc.perform(delete("/api/app-upgrade"))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/app-upgrade"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.projectName").value(""));
    }

    @Test
    void snippetsCanBeCreatedUpdatedListedAndDeleted() throws Exception {
        String response = mockMvc.perform(post("/api/snippets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title":"Fetch JSON",
                                  "language":"typescript",
                                  "description":"Typed fetch helper",
                                  "code":"const response = await fetch('/api');"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Fetch JSON"))
                .andReturn()
                .getResponse()
                .getContentAsString();
        String id = com.jayway.jsonpath.JsonPath.read(response, "$.id");

        mockMvc.perform(get("/api/snippets"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));
        mockMvc.perform(put("/api/snippets/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title":"Fetch typed JSON",
                                  "language":"typescript",
                                  "description":"Updated note",
                                  "code":"const response = await fetch('/api/v2');"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Fetch typed JSON"));
        mockMvc.perform(delete("/api/snippets/{id}", id))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/snippets"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void snippetsRejectBlankCode() throws Exception {
        mockMvc.perform(post("/api/snippets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title":"Empty",
                                  "language":"text",
                                  "description":"",
                                  "code":"  "
                                }
                                """))
                .andExpect(status().isBadRequest());
    }
}
