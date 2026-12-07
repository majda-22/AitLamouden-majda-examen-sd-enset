package ma.enset.beneficiary.query;

import java.util.UUID;
import java.util.List;

public final class BeneficiaryQueries {
    private BeneficiaryQueries() {
    }

    public record All() {
    }

    public record AllResult(List<Beneficiary> items) {
    }

    public record ById(UUID id) {
    }
}
