package ma.enset.chatbot;

import org.springframework.ai.retry.NonTransientAiException;
import org.springframework.ai.retry.TransientAiException;
import org.springframework.ai.tool.execution.ToolExecutionException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.client.RestClientException;

@RestControllerAdvice
public class ChatExceptionHandler {
    @ExceptionHandler({NonTransientAiException.class, TransientAiException.class,
            ToolExecutionException.class, RestClientException.class})
    public ProblemDetail unavailable(Exception exception) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_GATEWAY,
                "Le fournisseur IA ou un outil MCP n’a pas répondu correctement. Vérifier la configuration et les services.");
    }
}
