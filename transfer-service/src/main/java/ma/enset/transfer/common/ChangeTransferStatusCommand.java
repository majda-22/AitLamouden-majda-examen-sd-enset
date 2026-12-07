package ma.enset.transfer.common;

import java.util.UUID;
import org.axonframework.modelling.command.TargetAggregateIdentifier;

public record ChangeTransferStatusCommand(@TargetAggregateIdentifier UUID id, TransferStatus status) {
}
