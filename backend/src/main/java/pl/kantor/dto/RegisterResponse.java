package pl.kantor.dto;

public record RegisterResponse(
    Long id,
    String email,
    String createdAt
) {}
