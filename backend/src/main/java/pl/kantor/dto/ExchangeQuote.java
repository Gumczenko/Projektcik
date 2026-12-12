package pl.kantor.dto;

import java.math.BigDecimal;

public record ExchangeQuote(
    String type,
    String currency,
    BigDecimal amount,
    String fromCurrency,
    String toCurrency,
    BigDecimal fromAmount,
    BigDecimal toAmount,
    BigDecimal appliedRate,
    String tableNumber,
    String effectiveDate
) {}
