package ma.enset.beneficiary.query;

import ma.enset.beneficiary.common.BeneficiaryCreatedEvent;
import org.axonframework.config.ProcessingGroup;
import org.axonframework.eventhandling.EventHandler;
import org.axonframework.queryhandling.QueryHandler;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ProcessingGroup("beneficiaries")
public class BeneficiaryProjection {
    private final BeneficiaryRepository repository;

    public BeneficiaryProjection(BeneficiaryRepository repository) {
        this.repository = repository;
    }

    @EventHandler
    @Transactional
    public void on(BeneficiaryCreatedEvent event) {
        repository.save(new Beneficiary(event));
    }

    @QueryHandler
    @Transactional(readOnly = true)
    public BeneficiaryQueries.AllResult handle(BeneficiaryQueries.All query) {
        return new BeneficiaryQueries.AllResult(repository.findAll());
    }

    @QueryHandler
    @Transactional(readOnly = true)
    public Beneficiary handle(BeneficiaryQueries.ById query) {
        return repository.findById(query.id()).orElse(null);
    }
}
