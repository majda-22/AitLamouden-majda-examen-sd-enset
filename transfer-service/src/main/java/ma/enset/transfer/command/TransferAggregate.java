package ma.enset.transfer.command;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import ma.enset.transfer.common.*;
import org.axonframework.commandhandling.CommandExecutionException;
import org.axonframework.commandhandling.CommandHandler;
import org.axonframework.eventsourcing.EventSourcingHandler;
import org.axonframework.modelling.command.AggregateIdentifier;
import org.axonframework.spring.stereotype.Aggregate;

import static org.axonframework.modelling.command.AggregateLifecycle.apply;

@Aggregate
public class TransferAggregate {
    @AggregateIdentifier
    private UUID id;
    private UUID beneficiaryId;
    private String sourceRib;
    private BigDecimal amount;
    private String description;
    private Instant createdAt;
    private TransferType type;
    private TransferStatus status;

    protected TransferAggregate() {
    }

    @CommandHandler
    public TransferAggregate(CreateTransferCommand command) {
        if (command.id() == null || command.beneficiaryId() == null || command.type() == null
                || command.description() == null || command.description().isBlank()
                || command.description().length() > 255) {
            throw new CommandExecutionException("Virement incomplet ou invalide", null, "INVALID_TRANSFER");
        }
        if (command.sourceRib() == null || !command.sourceRib().matches("[0-9]{24}")
                || command.sourceRib().equals("0".repeat(24))) {
            throw new CommandExecutionException("RIB source invalide", null, "INVALID_SOURCE_RIB");
        }
        if (command.amount() == null || command.amount().compareTo(new BigDecimal("100")) <= 0) {
            throw new CommandExecutionException("Montant strictement supérieur à 100 DH requis", null, "INVALID_AMOUNT");
        }
        if (!hasSufficientBalance(command.sourceRib(), command.amount())) {
            throw new CommandExecutionException("Solde simulé insuffisant", null, "INSUFFICIENT_BALANCE");
        }
        apply(new TransferCreatedEvent(command.id(), command.beneficiaryId(), command.sourceRib(),
                command.amount(), command.description().trim(), Instant.now(), command.type()));
    }

    private boolean hasSufficientBalance(String rib, BigDecimal value) {
        BigDecimal simulatedBalance = new BigDecimal("10000.00");
        return rib != null && simulatedBalance.compareTo(value) >= 0;
    }

    public void changeStatus(TransferStatus target) {
        if (!status.canTransitionTo(target)) {
            throw new CommandExecutionException("Transition d’état interdite", null, "INVALID_TRANSITION");
        }
        apply(new TransferStatusChangedEvent(id, target));
    }

    @EventSourcingHandler
    public void on(TransferCreatedEvent event) {
        id = event.id();
        beneficiaryId = event.beneficiaryId();
        sourceRib = event.sourceRib();
        amount = event.amount();
        description = event.description();
        createdAt = event.createdAt();
        type = event.type();
        status = TransferStatus.PENDING;
    }

    @EventSourcingHandler
    public void on(TransferStatusChangedEvent event) {
        status = event.status();
    }
}
