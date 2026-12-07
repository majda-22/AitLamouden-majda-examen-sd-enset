package ma.enset.transfer.common;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record TransferCreatedEvent(UUID id, UUID beneficiaryId, String sourceRib,
        BigDecimal amount, String description, Instant createdAt, TransferType type) {
}
