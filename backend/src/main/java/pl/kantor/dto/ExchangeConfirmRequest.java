package pl.kantor.dto;

import java.math.BigDecimal;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public record ExchangeConfirmRequest(

    @NotNull
    @Valid
    ExchangeRequest exchange,

    @NotNull
    @DecimalMin(value = "0", inclusive = false)
    BigDecimal expectedRate,

    @NotBlank
    String expectedTableNumber

) {}
