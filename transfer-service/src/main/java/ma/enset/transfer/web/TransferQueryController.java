package ma.enset.transfer.web;

import java.util.List;
import java.util.UUID;
import ma.enset.transfer.query.Transfer;
import ma.enset.transfer.query.TransferQueries;
import org.axonframework.messaging.responsetypes.ResponseTypes;
import org.axonframework.queryhandling.QueryGateway;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/transfers/queries")
public class TransferQueryController {
    private final QueryGateway queryGateway;

    public TransferQueryController(QueryGateway queryGateway) {
        this.queryGateway = queryGateway;
    }

    @GetMapping
    public List<Transfer> all() {
        return queryGateway.query(new TransferQueries.All(),
                TransferQueries.AllResult.class).join().items();
    }

    @GetMapping("/{id}")
    public Transfer byId(@PathVariable UUID id) {
        return queryGateway.query(new TransferQueries.ById(id),
                        ResponseTypes.optionalInstanceOf(Transfer.class)).join()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Virement introuvable"));
    }
}
