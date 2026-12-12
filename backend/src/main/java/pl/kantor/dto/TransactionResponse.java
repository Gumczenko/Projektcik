package pl.kantor.dto;

import java.math.BigDecimal;

public record TransactionResponse(
    Long id,
    String type,
    String fromCurrency,
    String toCurrency,
    BigDecimal fromAmount,
    BigDecimal toAmount,
    BigDecimal appliedRate,
    String createdAt
) {}
