package ma.enset.beneficiary.web;

import java.util.List;
import java.util.UUID;
import ma.enset.beneficiary.query.Beneficiary;
import ma.enset.beneficiary.query.BeneficiaryQueries;
import org.axonframework.messaging.responsetypes.ResponseTypes;
import org.axonframework.queryhandling.QueryGateway;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/beneficiaries/queries")
public class BeneficiaryQueryController {
    private final QueryGateway queryGateway;

    public BeneficiaryQueryController(QueryGateway queryGateway) {
        this.queryGateway = queryGateway;
    }

    @GetMapping
    public List<Beneficiary> all() {
        return queryGateway.query(new BeneficiaryQueries.All(),
                BeneficiaryQueries.AllResult.class).join().items();
    }

    @GetMapping("/{id}")
    public Beneficiary byId(@PathVariable UUID id) {
        return queryGateway.query(new BeneficiaryQueries.ById(id),
                        ResponseTypes.optionalInstanceOf(Beneficiary.class)).join()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bénéficiaire introuvable"));
    }
}
