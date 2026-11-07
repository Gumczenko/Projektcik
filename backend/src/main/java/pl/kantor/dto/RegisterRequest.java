package pl.kantor.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(

    @NotBlank(message = "Email jest wymagany")
    @Email(message = "Nieprawidlowy adres email")
    @Size(max = 254)
    String email,

    @NotBlank(message = "Haslo jest wymagane")
    @Size(min = 8, max = 72,
          message = "Haslo musi miec od 8 do 72 znakow")
    String password

) {}
