package ma.enset.beneficiary.web;

import org.axonframework.commandhandling.CommandExecutionException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
@Order(Ordered.HIGHEST_PRECEDENCE)
public class ApiExceptionHandler {
    @ExceptionHandler(CommandExecutionException.class)
    public ProblemDetail commandFailure(CommandExecutionException exception) {
        Object code = exception.getDetails().orElse(null);
        if ("INVALID_RIB".equals(code) || "INVALID_BENEFICIARY".equals(code)) {
            ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
                    "INVALID_RIB".equals(code) ? "RIB refusé : 24 chiffres requis et RIB nul interdit (simulation)."
                            : "Nom, prénom et type de personne obligatoires ; noms limités à 100 caractères.");
            problem.setProperty("code", code);
            return problem;
        }
        return ProblemDetail.forStatusAndDetail(HttpStatus.SERVICE_UNAVAILABLE,
                "La commande n’a pas pu être traitée. Vérifier la connexion à Axon Server.");
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail invalidRequest(MethodArgumentNotValidException exception) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
                "Les données du bénéficiaire sont invalides.");
        problem.setProperty("fields", exception.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage()).toList());
        return problem;
    }
}
