package ma.enset.transfer.query;

import java.util.List;
import java.util.UUID;

public final class TransferQueries {
    private TransferQueries() {
    }

    public record All() {
    }

    public record AllResult(List<Transfer> items) {
    }

    public record ById(UUID id) {
    }
}
