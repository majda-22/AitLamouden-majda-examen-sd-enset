package ma.enset.transfer.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.net.URI;
import java.util.UUID;
import ma.enset.transfer.common.*;
import org.axonframework.commandhandling.gateway.CommandGateway;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transfers/commands")
public class TransferCommandController {
    private final CommandGateway commandGateway;

    public TransferCommandController(CommandGateway commandGateway) {
        this.commandGateway = commandGateway;
    }

    public record CreateRequest(@NotNull UUID beneficiaryId, @NotBlank String sourceRib,
            @NotNull BigDecimal amount, @NotBlank @Size(max = 255) String description,
            @NotNull TransferType type) {
    }

    public record StatusRequest(@NotNull TransferStatus status) {
    }

    public record CreatedResponse(UUID id, TransferStatus status) {
    }

    @PostMapping
    public ResponseEntity<CreatedResponse> create(@Valid @RequestBody CreateRequest request) {
        UUID id = UUID.randomUUID();
        commandGateway.sendAndWait(new CreateTransferCommand(id, request.beneficiaryId(),
                request.sourceRib(), request.amount(), request.description(), request.type()));
        return ResponseEntity.created(URI.create("/api/transfers/queries/" + id))
                .body(new CreatedResponse(id, TransferStatus.PENDING));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Void> changeStatus(@PathVariable UUID id, @Valid @RequestBody StatusRequest request) {
        commandGateway.sendAndWait(new ChangeTransferStatusCommand(id, request.status()));
        return ResponseEntity.noContent().build();
    }
}
