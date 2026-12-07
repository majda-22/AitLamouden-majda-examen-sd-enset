package ma.enset.beneficiary.common;

import java.util.UUID;
import org.axonframework.modelling.command.TargetAggregateIdentifier;

public record CreateBeneficiaryCommand(
        @TargetAggregateIdentifier UUID id,
        String lastName,
        String firstName,
        String rib,
        PersonType personType) {
}
