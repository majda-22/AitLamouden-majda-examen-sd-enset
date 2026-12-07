package ma.enset.transfer.web;

import java.util.Map;
import org.axonframework.commandhandling.CommandExecutionException;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
@Order(Ordered.HIGHEST_PRECEDENCE)
public class ApiExceptionHandler {
    private static final Map<String, String> MESSAGES = Map.of(
            "INVALID_TRANSFER", "Bénéficiaire, description et type obligatoires ; description limitée à 255 caractères.",
            "INVALID_SOURCE_RIB", "RIB source invalide : 24 chiffres requis et RIB nul interdit.",
            "INVALID_AMOUNT", "Le montant doit être strictement supérieur à 100 DH.",
            "INSUFFICIENT_BALANCE", "Solde simulé insuffisant : 10 000 DH disponibles.",
            "INVALID_TRANSITION", "Seules les transitions PENDING vers EXECUTED, REJECTED ou CANCELED sont autorisées.",
            "TRANSFER_NOT_FOUND", "Virement introuvable.");

    @ExceptionHandler(CommandExecutionException.class)
    public ProblemDetail commandFailure(CommandExecutionException exception) {
        Object details = exception.getDetails().orElse(null);
        if (details instanceof String code && MESSAGES.containsKey(code)) {
            HttpStatus status = switch (code) {
                case "INVALID_TRANSITION" -> HttpStatus.CONFLICT;
                case "TRANSFER_NOT_FOUND" -> HttpStatus.NOT_FOUND;
                default -> HttpStatus.BAD_REQUEST;
            };
            ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, MESSAGES.get(code));
            problem.setProperty("code", code);
            return problem;
        }
        return ProblemDetail.forStatusAndDetail(HttpStatus.SERVICE_UNAVAILABLE,
                "La commande n’a pas pu être traitée. Vérifier la connexion à Axon Server.");
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail invalidRequest(MethodArgumentNotValidException exception) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
                "Les données du virement sont invalides.");
        problem.setProperty("fields", exception.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage()).toList());
        return problem;
    }
}
