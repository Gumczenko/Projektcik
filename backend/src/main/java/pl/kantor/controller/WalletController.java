
package pl.kantor.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import pl.kantor.dto.TopUpRequest;
import pl.kantor.dto.TopUpResponse;
import pl.kantor.dto.WalletBalanceResponse;
import pl.kantor.service.WalletService;

@RestController
@RequestMapping("/api/wallet")
public class WalletController {

    private final WalletService walletService;

    public WalletController(WalletService walletService) {
        this.walletService = walletService;
    }

    @GetMapping
    public ResponseEntity<List<WalletBalanceResponse>> getWallet(
            @AuthenticationPrincipal Jwt jwt
    ) {
        Long userId = Long.valueOf(jwt.getSubject());

        return ResponseEntity.ok(
            walletService.getBalances(userId)
        );
    }

    @PostMapping("/top-up")
    public ResponseEntity<TopUpResponse> topUp(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody TopUpRequest request
    ) {
        Long userId = Long.valueOf(jwt.getSubject());

        TopUpResponse response = walletService.topUp(
            userId,
            request.amount()
        );

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(response);
    }
}
