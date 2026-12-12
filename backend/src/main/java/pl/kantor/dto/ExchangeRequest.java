package pl.kantor.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.*;

public record ExchangeRequest(

    @NotBlank
    @Pattern(regexp = "BUY|SELL")
    String type,

    @NotBlank
    @Pattern(regexp = "EUR|USD|GBP|CHF")
    String currency,

    @NotNull
    @DecimalMin("0.01")
    @DecimalMax("100000.00")
    @Digits(integer = 6, fraction = 2)
    BigDecimal amount

) {}
