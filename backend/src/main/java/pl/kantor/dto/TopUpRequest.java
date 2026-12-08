package pl.kantor.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

public record TopUpRequest(

    @NotNull(message = "Kwota jest wymagana")
    @DecimalMin(value = "0.01", message = "Minimalna kwota to 0.01 PLN")
    @DecimalMax(value = "100000.00", message = "Maksymalna kwota to 100000 PLN")
    @Digits(integer = 6, fraction = 2,
            message = "Kwota moze miec maksymalnie 2 miejsca po przecinku")
    BigDecimal amount

) {}
