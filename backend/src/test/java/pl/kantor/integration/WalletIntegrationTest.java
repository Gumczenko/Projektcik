package pl.kantor.integration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.server.ResponseStatusException;

import pl.kantor.dto.ExchangeQuote;
import pl.kantor.dto.TransactionResponse;
import pl.kantor.dto.WalletBalanceResponse;
import pl.kantor.service.WalletService;

@SpringBootTest
@ActiveProfiles("test")
class WalletIntegrationTest {

    @Autowired
    private WalletService walletService;

    @Autowired
    private JdbcTemplate jdbc;

    private Long userId;

    @BeforeEach
    void setUp() {
        userId = createUser();
    }

    private Long createUser() {

        String email =
            UUID.randomUUID() + "@example.com";

        jdbc.update(
            """
            INSERT INTO users (
                email,
                password_hash,
                created_at
            )
            VALUES (?, ?, ?)
            """,
            email,
            "test-password-hash",
            "2026-12-12T10:00:00Z"
        );

        return jdbc.queryForObject(
            "SELECT id FROM users WHERE email = ?",
            Long.class,
            email
        );
    }

    private BigDecimal balance(
        Long id,
        String currency
    ) {

        return walletService.getBalances(id)
            .stream()
            .filter(item ->
                currency.equals(item.currency())
            )
            .findFirst()
            .orElseThrow()
            .balance();
    }

    private ExchangeQuote buyQuote() {
        return new ExchangeQuote(
            "BUY",
            "EUR",
            new BigDecimal("100.00"),
            "PLN",
            "EUR",
            new BigDecimal("425.00"),
            new BigDecimal("100.00"),
            new BigDecimal("4.2500"),
            "TEST/C/NBP/2026",
            "2026-12-11"
        );
    }

    private ExchangeQuote sellQuote() {
        return new ExchangeQuote(
            "SELL",
            "EUR",
            new BigDecimal("20.00"),
            "EUR",
            "PLN",
            new BigDecimal("20.00"),
            new BigDecimal("83.00"),
            new BigDecimal("4.1500"),
            "TEST/C/NBP/2026",
            "2026-12-11"
        );
    }

    // TEST 1 - Nowy portfel

    @Test
    void shouldInitializeWalletWithZeroBalances() {

        List<WalletBalanceResponse> balances =
            walletService.getBalances(userId);

        assertEquals(5, balances.size());

        for (String currency :
                Arrays.asList(
                    "PLN", "EUR", "USD", "GBP", "CHF"
                )) {

            assertEquals(
                new BigDecimal("0.00"),
                balance(userId, currency)
            );
        }
    }

    // TEST 2 - Doladowanie portfela

    @Test
    void shouldTopUpPlnBalance() {

        walletService.topUp(
            userId,
            new BigDecimal("1000.50")
        );

        assertEquals(
            new BigDecimal("1000.50"),
            balance(userId, "PLN")
        );
    }

    // TEST 3 - Kupno waluty

    @Test
    void shouldBuyCurrencyAndUpdateBothBalances() {

        walletService.topUp(
            userId,
            new BigDecimal("1000.00")
        );

        walletService.executeExchange(
            userId,
            buyQuote()
        );

        assertEquals(
            new BigDecimal("575.00"),
            balance(userId, "PLN")
        );

        assertEquals(
            new BigDecimal("100.00"),
            balance(userId, "EUR")
        );
    }

    // TEST 4 - Sprzedaz waluty

    @Test
    void shouldSellCurrencyAndUpdateBothBalances() {

        walletService.topUp(
            userId,
            new BigDecimal("1000.00")
        );

        walletService.executeExchange(
            userId,
            buyQuote()
        );

        walletService.executeExchange(
            userId,
            sellQuote()
        );

        assertEquals(
            new BigDecimal("658.00"),
            balance(userId, "PLN")
        );

        assertEquals(
            new BigDecimal("80.00"),
            balance(userId, "EUR")
        );
    }

    // TEST 5 - Brak wystarczajacych srodkow

    @Test
    void shouldRejectExchangeWhenFundsAreInsufficient() {

        walletService.topUp(
            userId,
            new BigDecimal("100.00")
        );

        ResponseStatusException exception =
            assertThrows(
                ResponseStatusException.class,
                () -> walletService.executeExchange(
                    userId,
                    buyQuote()
                )
            );

        assertEquals(
            422,
            exception.getStatusCode().value()
        );

        assertEquals(
            new BigDecimal("100.00"),
            balance(userId, "PLN")
        );

        assertEquals(
            new BigDecimal("0.00"),
            balance(userId, "EUR")
        );

        assertEquals(
            1,
            walletService.getTransactions(userId).size()
        );
    }

    // TEST 6 - Sprzedaz waluty bez srodkow

    @Test
    void shouldRejectSellingCurrencyWithoutFunds() {

        ResponseStatusException exception =
            assertThrows(
                ResponseStatusException.class,
                () -> walletService.executeExchange(
                    userId,
                    sellQuote()
                )
            );

        assertEquals(
            422,
            exception.getStatusCode().value()
        );

        assertEquals(
            new BigDecimal("0.00"),
            balance(userId, "PLN")
        );

        assertEquals(
            new BigDecimal("0.00"),
            balance(userId, "EUR")
        );

        assertTrue(
            walletService.getTransactions(userId).isEmpty()
        );
    }

    // TEST 7 - Historia transakcji

    @Test
    void shouldSaveTransactionHistory() {

        walletService.topUp(
            userId,
            new BigDecimal("1000.00")
        );

        walletService.executeExchange(
            userId,
            buyQuote()
        );

        walletService.executeExchange(
            userId,
            sellQuote()
        );

        List<TransactionResponse> history =
            walletService.getTransactions(userId);

        assertEquals(3, history.size());

        assertEquals("SELL", history.get(0).type());
        assertEquals("BUY", history.get(1).type());
        assertEquals("TOP_UP", history.get(2).type());

        assertEquals(
            new BigDecimal("4.1500"),
            history.get(0).appliedRate()
        );

        assertEquals(
            new BigDecimal("4.2500"),
            history.get(1).appliedRate()
        );

        assertNull(history.get(2).fromAmount());
        assertNull(history.get(2).appliedRate());

        assertEquals(
            new BigDecimal("1000.00"),
            history.get(2).toAmount()
        );
    }

    // TEST 8 - Oddzielne portfele uzytkownikow

    @Test
    void shouldKeepUserWalletsAndHistorySeparate() {

        Long secondUserId = createUser();

        walletService.topUp(
            userId,
            new BigDecimal("500.00")
        );

        walletService.topUp(
            secondUserId,
            new BigDecimal("200.00")
        );

        assertEquals(
            new BigDecimal("500.00"),
            balance(userId, "PLN")
        );

        assertEquals(
            new BigDecimal("200.00"),
            balance(secondUserId, "PLN")
        );

        List<TransactionResponse> firstHistory =
            walletService.getTransactions(userId);

        List<TransactionResponse> secondHistory =
            walletService.getTransactions(secondUserId);

        assertEquals(1, firstHistory.size());
        assertEquals(1, secondHistory.size());

        assertEquals(
            new BigDecimal("500.00"),
            firstHistory.get(0).toAmount()
        );

        assertEquals(
            new BigDecimal("200.00"),
            secondHistory.get(0).toAmount()
        );
    }

    // TEST 9 - Rollback transakcji

    @Test
    void shouldRollbackWhenCreditFails() {

        walletService.topUp(
            userId,
            new BigDecimal("1000.00")
        );

        // Sztucznie ustawiamy maksymalne saldo EUR,
        // aby dodanie kolejnych srodkow nie bylo mozliwe.

        jdbc.update(
            """
            UPDATE wallet_balances
            SET balance_minor = ?
            WHERE user_id = ?
              AND currency = 'EUR'
            """,
            Long.MAX_VALUE,
            userId
        );

        BigDecimal eurBefore =
            balance(userId, "EUR");

        ResponseStatusException exception =
            assertThrows(
                ResponseStatusException.class,
                () -> walletService.executeExchange(
                    userId,
                    buyQuote()
                )
            );

        assertEquals(
            409,
            exception.getStatusCode().value()
        );

        // PLN musza zostac przywrocone przez rollback.

        assertEquals(
            new BigDecimal("1000.00"),
            balance(userId, "PLN")
        );

        assertEquals(
            eurBefore,
            balance(userId, "EUR")
        );

        // W historii pozostaje tylko doladowanie.

        assertEquals(
            1,
            walletService.getTransactions(userId).size()
        );
    }
}
