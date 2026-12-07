package ma.enset.transfer.common;

import java.math.BigDecimal;
import java.util.UUID;
import org.axonframework.modelling.command.TargetAggregateIdentifier;

public record CreateTransferCommand(
        @TargetAggregateIdentifier UUID id, UUID beneficiaryId, String sourceRib,
        BigDecimal amount, String description, TransferType type) {
}
