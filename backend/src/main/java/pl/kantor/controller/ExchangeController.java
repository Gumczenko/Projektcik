package pl.kantor.controller;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import pl.kantor.dto.ExchangeRequest;
import pl.kantor.dto.ExchangeQuote;
import pl.kantor.dto.ExchangeConfirmRequest;
import pl.kantor.dto.TransactionResponse;
import pl.kantor.service.ExchangeService;

@RestController
@RequestMapping("/api/exchange")
public class ExchangeController {

    private final ExchangeService exchangeService;

    public ExchangeController(
        ExchangeService exchangeService
    ) {
        this.exchangeService = exchangeService;
    }

    @PostMapping("/quote")
    public ExchangeQuote quote(
        @Valid @RequestBody ExchangeRequest request
    ) {
        return exchangeService.quote(request);
    }

    @PostMapping("/execute")
    public ResponseEntity<TransactionResponse> execute(
        @AuthenticationPrincipal Jwt jwt,
        @Valid @RequestBody ExchangeConfirmRequest request
    ) {

        Long userId = Long.valueOf(jwt.getSubject());

        TransactionResponse response =
            exchangeService.execute(userId, request);

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(response);
    }
}
