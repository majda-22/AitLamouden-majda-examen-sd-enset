package ma.enset.transfer.query;

import ma.enset.transfer.common.TransferCreatedEvent;
import ma.enset.transfer.common.TransferStatusChangedEvent;
import org.axonframework.config.ProcessingGroup;
import org.axonframework.eventhandling.EventHandler;
import org.axonframework.queryhandling.QueryHandler;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ProcessingGroup("transfers")
public class TransferProjection {
    private final TransferRepository repository;

    public TransferProjection(TransferRepository repository) {
        this.repository = repository;
    }

    @EventHandler
    @Transactional
    public void on(TransferCreatedEvent event) {
        repository.save(new Transfer(event));
    }

    @EventHandler
    @Transactional
    public void on(TransferStatusChangedEvent event) {
        Transfer transfer = repository.findById(event.id()).orElseThrow();
        transfer.status = event.status();
        repository.save(transfer);
    }

    @QueryHandler
    @Transactional(readOnly = true)
    public TransferQueries.AllResult handle(TransferQueries.All query) {
        return new TransferQueries.AllResult(repository.findAll());
    }

    @QueryHandler
    @Transactional(readOnly = true)
    public Transfer handle(TransferQueries.ById query) {
        return repository.findById(query.id()).orElse(null);
    }
}
