package pl.kantor.dto;

import java.math.BigDecimal;

public record TopUpResponse(
    String currency,
    BigDecimal amount,
    BigDecimal balance,
    String createdAt
) {}