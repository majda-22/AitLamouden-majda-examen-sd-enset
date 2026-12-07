package ma.enset.transfer.query;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import ma.enset.transfer.common.*;

@Entity
@Table(name = "bank_transfer")
public class Transfer {
    @Id
    public UUID id;
    @Column(nullable = false)
    public UUID beneficiaryId;
    @Column(nullable = false, length = 24)
    public String sourceRib;
    @Column(nullable = false, columnDefinition = "DECFLOAT")
    public BigDecimal amount;
    @Column(nullable = false, length = 255)
    public String description;
    @Column(nullable = false)
    public Instant createdAt;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    public TransferType type;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    public TransferStatus status;

    protected Transfer() {
    }

    public Transfer(TransferCreatedEvent event) {
        id = event.id();
        beneficiaryId = event.beneficiaryId();
        sourceRib = event.sourceRib();
        amount = event.amount();
        description = event.description();
        createdAt = event.createdAt();
        type = event.type();
        status = TransferStatus.PENDING;
    }
}
