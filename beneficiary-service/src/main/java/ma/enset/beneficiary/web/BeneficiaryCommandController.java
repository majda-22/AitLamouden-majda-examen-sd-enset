package ma.enset.beneficiary.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.net.URI;
import java.util.UUID;
import ma.enset.beneficiary.common.CreateBeneficiaryCommand;
import ma.enset.beneficiary.common.PersonType;
import org.axonframework.commandhandling.gateway.CommandGateway;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/beneficiaries/commands")
public class BeneficiaryCommandController {
    private final CommandGateway commandGateway;

    public BeneficiaryCommandController(CommandGateway commandGateway) {
        this.commandGateway = commandGateway;
    }

    public record CreateRequest(
            @NotBlank @Size(max = 100) String lastName,
            @NotBlank @Size(max = 100) String firstName,
            @NotBlank String rib,
            @NotNull PersonType personType) {
    }

    public record CreatedResponse(UUID id) {
    }

    @PostMapping
    public ResponseEntity<CreatedResponse> create(@Valid @RequestBody CreateRequest request) {
        UUID id = UUID.randomUUID();
        commandGateway.sendAndWait(new CreateBeneficiaryCommand(id, request.lastName(),
                request.firstName(), request.rib(), request.personType()));
        return ResponseEntity.created(URI.create("/api/beneficiaries/queries/" + id))
                .body(new CreatedResponse(id));
    }
}
