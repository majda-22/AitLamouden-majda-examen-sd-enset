package ma.enset.beneficiary.query;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Column;
import java.util.UUID;
import ma.enset.beneficiary.common.BeneficiaryCreatedEvent;
import ma.enset.beneficiary.common.PersonType;

@Entity
public class Beneficiary {
    @Id
    public UUID id;
    @Column(nullable = false, length = 100)
    public String lastName;
    @Column(nullable = false, length = 100)
    public String firstName;
    @Column(nullable = false, length = 24)
    public String rib;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    public PersonType personType;

    protected Beneficiary() {
    }

    public Beneficiary(BeneficiaryCreatedEvent event) {
        id = event.id();
        lastName = event.lastName();
        firstName = event.firstName();
        rib = event.rib();
        personType = event.personType();
    }
}
