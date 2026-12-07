package ma.enset.transfer.common;

import java.util.UUID;

public record TransferStatusChangedEvent(UUID id, TransferStatus status) {
}
