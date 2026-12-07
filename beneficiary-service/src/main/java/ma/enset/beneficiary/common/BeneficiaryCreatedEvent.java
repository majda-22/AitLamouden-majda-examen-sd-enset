package ma.enset.beneficiary.common;

import java.util.UUID;

public record BeneficiaryCreatedEvent(
        UUID id, String lastName, String firstName, String rib, PersonType personType) {
}
