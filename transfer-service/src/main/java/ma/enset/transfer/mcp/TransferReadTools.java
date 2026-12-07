package ma.enset.transfer.mcp;

import java.util.List;
import java.util.UUID;
import ma.enset.transfer.query.Transfer;
import ma.enset.transfer.query.TransferQueries;
import org.axonframework.messaging.responsetypes.ResponseTypes;
import org.axonframework.queryhandling.QueryGateway;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Component;

@Component
public class TransferReadTools {
    private final QueryGateway queryGateway;

    public TransferReadTools(QueryGateway queryGateway) {
        this.queryGateway = queryGateway;
    }

    @Tool(name = "list_transfers", description = "Consulter la liste des virements, avec montants en DH et états. Lecture seule.")
    public List<Transfer> list() {
        return queryGateway.query(new TransferQueries.All(), TransferQueries.AllResult.class).join().items();
    }

    @Tool(name = "get_transfer", description = "Consulter un virement par son UUID. Lecture seule.")
    public Transfer byId(@ToolParam(description = "UUID du virement") String id) {
        return queryGateway.query(new TransferQueries.ById(UUID.fromString(id)),
                        ResponseTypes.optionalInstanceOf(Transfer.class)).join()
                .orElseThrow(() -> new IllegalArgumentException("Identifiant introuvable"));
    }
}
