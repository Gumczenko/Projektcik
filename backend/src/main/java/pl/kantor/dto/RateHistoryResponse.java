
package pl.kantor.dto;

import java.math.BigDecimal;
import java.util.List;

public record RateHistoryResponse(
    String code,
    String from,
    String to,
    List<Rate> rates
) {
    public record Rate(
        String effectiveDate,
        String tableNumber,
        BigDecimal bid,
        BigDecimal ask
    ) {}
}

