package pl.kantor.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest(

    @NotBlank(message = "Email jest wymagany")
    @Email(message = "Nieprawidlowy email")
    String email,

    @NotBlank(message = "Haslo jest wymagane")
    String password

) {}
