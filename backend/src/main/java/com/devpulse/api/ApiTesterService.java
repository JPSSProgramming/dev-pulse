package com.devpulse.api;

import com.devpulse.common.ResourceNotFoundException;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ApiTesterService {

    private static final Pattern SENSITIVE_NAME =
            Pattern.compile("authorization|token|secret|api[-_]?key|password", Pattern.CASE_INSENSITIVE);
    private static final int MAX_HISTORY = 50;

    private final SavedApiRequestRepository savedRepository;
    private final ApiRequestHistoryRepository historyRepository;

    public ApiTesterService(
            SavedApiRequestRepository savedRepository,
            ApiRequestHistoryRepository historyRepository
    ) {
        this.savedRepository = savedRepository;
        this.historyRepository = historyRepository;
    }

    @Transactional(readOnly = true)
    public ApiTesterResponse getData() {
        return new ApiTesterResponse(
                savedRepository.findAllByOrderByCreatedAtDesc().stream()
                        .map(SavedApiRequest::toResponse)
                        .toList(),
                historyRepository.findAllByOrderByCreatedAtDesc().stream()
                        .limit(MAX_HISTORY)
                        .map(ApiRequestHistory::toResponse)
                        .toList()
        );
    }

    @Transactional
    public ApiTesterResponse.SavedRequestResponse save(SavedApiRequest.SavedRequestRequest request) {
        ApiRequestDraft safeRequest = sanitize(request.request());
        SavedApiRequest saved = savedRepository.save(new SavedApiRequest(
                UUID.randomUUID(),
                request.name(),
                safeRequest,
                com.devpulse.common.UtcTime.now()
        ));
        return saved.toResponse();
    }

    @Transactional
    public void deleteSaved(UUID id) {
        SavedApiRequest saved = savedRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Saved API request", id));
        savedRepository.delete(saved);
    }

    @Transactional
    public ApiTesterResponse.HistoryEntryResponse addHistory(
            ApiRequestHistory.ApiRequestHistoryRequest request
    ) {
        String safeUrl = sanitizeUrl(request.url());
        ApiRequestHistory history = historyRepository.save(new ApiRequestHistory(
                new ApiRequestHistory.ApiRequestHistoryRequest(
                        request.method(),
                        safeUrl,
                        request.status(),
                        request.durationMs()
                )
        ));
        List<ApiRequestHistory> entries = historyRepository.findAllByOrderByCreatedAtDesc();
        if (entries.size() > MAX_HISTORY) {
            historyRepository.deleteAll(entries.subList(MAX_HISTORY, entries.size()));
        }
        return history.toResponse();
    }

    @Transactional
    public void clearHistory() {
        historyRepository.deleteAllInBatch();
    }

    private ApiRequestDraft sanitize(ApiRequestDraft request) {
        return new ApiRequestDraft(
                request.method(),
                sanitizeUrl(request.url()),
                sanitizeLines(request.query(), '='),
                sanitizeLines(request.headers(), ':'),
                request.body(),
                request.bodyType()
        );
    }

    private String sanitizeLines(String value, char separator) {
        return value.lines()
                .map(line -> {
                    int split = line.indexOf(separator);
                    if (split <= 0) return null;
                    String name = line.substring(0, split).trim();
                    if (name.isEmpty()) return null;
                    String content = line.substring(split + 1).trim();
                    if (SENSITIVE_NAME.matcher(name).find()) {
                        return separator == ':' ? null : name + separator + "%5Bredacted%5D";
                    }
                    return name + separator + (separator == ':' ? " " : "") + content;
                })
                .filter(line -> line != null)
                .collect(java.util.stream.Collectors.joining("\n"));
    }

    private String sanitizeUrl(String value) {
        if (value.isBlank()) return value;
        URI uri;
        try {
            uri = URI.create(value.trim());
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("Saved request URL must be a valid absolute HTTP(S) URL", exception);
        }
        String scheme = uri.getScheme();
        if (scheme == null || uri.getHost() == null ||
                !(scheme.toLowerCase(Locale.ROOT).equals("http") || scheme.toLowerCase(Locale.ROOT).equals("https"))) {
            throw new IllegalArgumentException("Saved request URL must be a valid absolute HTTP(S) URL");
        }
        String host = uri.getHost().contains(":") ? "[" + uri.getHost() + "]" : uri.getHost();
        String authority = host + (uri.getPort() < 0 ? "" : ":" + uri.getPort());
        String path = uri.getRawPath() == null ? "" : uri.getRawPath();
        String query = sanitizeRawQuery(uri.getRawQuery());
        return scheme.toLowerCase(Locale.ROOT) + "://" + authority + path +
                (query == null ? "" : "?" + query) +
                (uri.getRawFragment() == null ? "" : "#" + uri.getRawFragment());
    }

    private String sanitizeRawQuery(String query) {
        if (query == null) return null;
        return java.util.Arrays.stream(query.split("&", -1))
                .map(part -> {
                    int separator = part.indexOf('=');
                    String rawName = separator < 0 ? part : part.substring(0, separator);
                    String name = URLDecoder.decode(rawName, StandardCharsets.UTF_8);
                    return SENSITIVE_NAME.matcher(name).find()
                            ? rawName + "=%5Bredacted%5D"
                            : part;
                })
                .collect(java.util.stream.Collectors.joining("&"));
    }
}
