package pl.kantor.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import pl.kantor.dto.TransactionResponse;
import pl.kantor.service.WalletService;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final WalletService walletService;

    public TransactionController(
        WalletService walletService
    ) {
        this.walletService = walletService;
    }

    @GetMapping
    public List<TransactionResponse> getTransactions(
        @AuthenticationPrincipal Jwt jwt
    ) {
        Long userId = Long.valueOf(jwt.getSubject());

        return walletService.getTransactions(userId);
    }
}
