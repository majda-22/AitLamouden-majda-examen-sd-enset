package ma.enset.beneficiary.mcp;

import java.util.List;
import java.util.UUID;
import ma.enset.beneficiary.query.Beneficiary;
import ma.enset.beneficiary.query.BeneficiaryQueries;
import org.axonframework.messaging.responsetypes.ResponseTypes;
import org.axonframework.queryhandling.QueryGateway;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Component;

@Component
public class BeneficiaryReadTools {
    private final QueryGateway queryGateway;

    public BeneficiaryReadTools(QueryGateway queryGateway) {
        this.queryGateway = queryGateway;
    }

    @Tool(name = "list_beneficiaries", description = "Consulter la liste des bénéficiaires. Lecture seule.")
    public List<Beneficiary> list() {
        return queryGateway.query(new BeneficiaryQueries.All(), BeneficiaryQueries.AllResult.class).join().items();
    }

    @Tool(name = "get_beneficiary", description = "Consulter un bénéficiaire par son UUID. Lecture seule.")
    public Beneficiary byId(@ToolParam(description = "UUID du bénéficiaire") String id) {
        return queryGateway.query(new BeneficiaryQueries.ById(UUID.fromString(id)),
                        ResponseTypes.optionalInstanceOf(Beneficiary.class)).join()
                .orElseThrow(() -> new IllegalArgumentException("Identifiant introuvable"));
    }
}
