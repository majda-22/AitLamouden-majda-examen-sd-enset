package ma.enset.transfer.command;

import ma.enset.transfer.common.ChangeTransferStatusCommand;
import org.axonframework.commandhandling.CommandExecutionException;
import org.axonframework.commandhandling.CommandHandler;
import org.axonframework.config.Configuration;
import org.axonframework.modelling.command.AggregateNotFoundException;
import org.springframework.stereotype.Component;

@Component
public class TransferStatusCommandHandler {
    private final Configuration configuration;

    public TransferStatusCommandHandler(Configuration configuration) {
        this.configuration = configuration;
    }

    @CommandHandler
    public void handle(ChangeTransferStatusCommand command) {
        try {
            configuration.repository(TransferAggregate.class).load(command.id().toString())
                    .execute(aggregate -> aggregate.changeStatus(command.status()));
        } catch (AggregateNotFoundException exception) {
            throw new CommandExecutionException("Virement introuvable", exception, "TRANSFER_NOT_FOUND");
        }
    }
}
