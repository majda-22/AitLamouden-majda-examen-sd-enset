package ma.enset.chatbot;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import org.springframework.ai.tool.ToolCallbackProvider;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
public class ChatController {
    private final BankAssistant assistant;
    private final ToolCallbackProvider tools;

    public ChatController(BankAssistant assistant, ToolCallbackProvider tools) {
        this.assistant = assistant;
        this.tools = tools;
    }

    public record ChatRequest(@NotBlank @Size(max = 4000) String message, UUID conversationId) {
    }

    public record ChatResponse(UUID conversationId, String answer) {
    }

    public record ToolView(String name, String description) {
    }

    @PostMapping
    public ChatResponse chat(@Valid @RequestBody ChatRequest request) {
        UUID id = request.conversationId() == null ? UUID.randomUUID() : request.conversationId();
        return new ChatResponse(id, assistant.ask(request.message(), id));
    }

    @GetMapping("/tools")
    public List<ToolView> tools() {
        return Arrays.stream(tools.getToolCallbacks())
                .map(tool -> new ToolView(tool.getToolDefinition().name(), tool.getToolDefinition().description()))
                .toList();
    }
}
