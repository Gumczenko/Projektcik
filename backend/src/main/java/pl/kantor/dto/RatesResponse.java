package pl.kantor.dto;

import java.math.BigDecimal;
import java.util.List;

public record RatesResponse(
    String effectiveDate,
    String tableNumber,
    List<Rate> rates
) {
    public record Rate(
        String code,
        String currency,
        BigDecimal bid,
        BigDecimal ask
    ) {}
}
