package ma.enset.beneficiary.command;

import java.util.UUID;
import ma.enset.beneficiary.common.BeneficiaryCreatedEvent;
import ma.enset.beneficiary.common.CreateBeneficiaryCommand;
import ma.enset.beneficiary.common.PersonType;
import org.axonframework.commandhandling.CommandHandler;
import org.axonframework.commandhandling.CommandExecutionException;
import org.axonframework.eventsourcing.EventSourcingHandler;
import org.axonframework.modelling.command.AggregateIdentifier;
import org.axonframework.spring.stereotype.Aggregate;

import static org.axonframework.modelling.command.AggregateLifecycle.apply;

@Aggregate
public class BeneficiaryAggregate {
    @AggregateIdentifier
    private UUID id;
    private String lastName;
    private String firstName;
    private String rib;
    private PersonType personType;

    protected BeneficiaryAggregate() {
    }

    @CommandHandler
    public BeneficiaryAggregate(CreateBeneficiaryCommand command) {
        if (command.id() == null || command.personType() == null
                || command.lastName() == null || command.lastName().isBlank()
                || command.firstName() == null || command.firstName().isBlank()
                || command.lastName().length() > 100 || command.firstName().length() > 100) {
            throw new CommandExecutionException("Bénéficiaire incomplet ou invalide", null, "INVALID_BENEFICIARY");
        }
        if (!validateRib(command.rib())) {
            throw new CommandExecutionException("RIB refusé par le validateur simulé", null, "INVALID_RIB");
        }
        apply(new BeneficiaryCreatedEvent(command.id(), command.lastName().trim(),
                command.firstName().trim(), command.rib(), command.personType()));
    }

    private boolean validateRib(String value) {
        return value != null && value.matches("[0-9]{24}") && !value.equals("0".repeat(24));
    }

    @EventSourcingHandler
    public void on(BeneficiaryCreatedEvent event) {
        id = event.id();
        lastName = event.lastName();
        firstName = event.firstName();
        rib = event.rib();
        personType = event.personType();
    }
}
