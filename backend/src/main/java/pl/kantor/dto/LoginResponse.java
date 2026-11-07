package pl.kantor.dto;

public record LoginResponse(
    String token,
    String tokenType,
    long expiresIn,
    String email
) {}
