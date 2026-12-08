package pl.kantor.service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import pl.kantor.dto.TopUpResponse;
import pl.kantor.dto.WalletBalanceResponse;
import pl.kantor.repository.UserRepository;

@Service
public class WalletService {

    private static final List<String> CURRENCIES =
        List.of("PLN", "EUR", "USD", "GBP", "CHF");

    private final JdbcTemplate jdbc;
    private final UserRepository userRepository;

    public WalletService(
            JdbcTemplate jdbc,
            UserRepository userRepository
    ) {
        this.jdbc = jdbc;
        this.userRepository = userRepository;
    }

    @Transactional
    public List<WalletBalanceResponse> getBalances(Long userId) {

        initializeBalances(userId);

        return jdbc.query(
            """
            SELECT currency, balance_minor
            FROM wallet_balances
            WHERE user_id = ?
            ORDER BY CASE currency
                WHEN 'PLN' THEN 1
                WHEN 'EUR' THEN 2
                WHEN 'USD' THEN 3
                WHEN 'GBP' THEN 4
                WHEN 'CHF' THEN 5
            END
            """,
            (rs, rowNum) -> new WalletBalanceResponse(
                rs.getString("currency"),
                fromMinorUnits(rs.getLong("balance_minor"))
            ),
            userId
        );
    }

    @Transactional
    public TopUpResponse topUp(
            Long userId,
            BigDecimal amount
    ) {

        initializeBalances(userId);

        // PLN ma dwie cyfry po przecinku.
        // 100.50 PLN zapisujemy jako 10050 groszy.
        long amountMinor = amount
            .movePointRight(2)
            .longValueExact();

        int updated = jdbc.update(
            """
            UPDATE wallet_balances
            SET balance_minor = balance_minor + ?
            WHERE user_id = ?
              AND currency = 'PLN'
              AND balance_minor <= 9223372036854775807 - ?
            """,
            amountMinor,
            userId,
            amountMinor
        );

        if (updated != 1) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Nie mozna zaktualizowac salda PLN"
            );
        }

        String createdAt = Instant.now().toString();

        jdbc.update(
            """
            INSERT INTO transactions (
                user_id,
                type,
                from_currency,
                to_currency,
                from_amount_minor,
                to_amount_minor,
                applied_rate,
                created_at
            )
            VALUES (?, 'TOP_UP', NULL, 'PLN', NULL, ?, NULL, ?)
            """,
            userId,
            amountMinor,
            createdAt
        );

        Long balanceMinor = jdbc.queryForObject(
            """
            SELECT balance_minor
            FROM wallet_balances
            WHERE user_id = ?
              AND currency = 'PLN'
            """,
            Long.class,
            userId
        );

        if (balanceMinor == null) {
            throw new IllegalStateException(
                "Nie znaleziono salda PLN"
            );
        }

        return new TopUpResponse(
            "PLN",
            fromMinorUnits(amountMinor),
            fromMinorUnits(balanceMinor),
            createdAt
        );
    }

    private void initializeBalances(Long userId) {

        if (!userRepository.existsById(userId)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Uzytkownik nie istnieje"
            );
        }

        for (String currency : CURRENCIES) {
            jdbc.update(
                """
                INSERT INTO wallet_balances (
                    user_id,
                    currency,
                    balance_minor
                )
                VALUES (?, ?, 0)
                ON CONFLICT(user_id, currency) DO NOTHING
                """,
                userId,
                currency
            );
        }
    }

    private BigDecimal fromMinorUnits(long amountMinor) {
        return BigDecimal.valueOf(amountMinor, 2);
    }
}
