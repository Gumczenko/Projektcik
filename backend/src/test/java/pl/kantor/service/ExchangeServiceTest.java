package pl.kantor.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import pl.kantor.dto.ExchangeConfirmRequest;
import pl.kantor.dto.ExchangeQuote;
import pl.kantor.dto.ExchangeRequest;
import pl.kantor.dto.RatesResponse;
import pl.kantor.dto.TransactionResponse;

class ExchangeServiceTest {

    private NbpRatesService nbpRatesService;
    private WalletService walletService;
    private ExchangeService exchangeService;

    @BeforeEach
    void setUp() {

        nbpRatesService = mock(NbpRatesService.class);
        walletService = mock(WalletService.class);

        exchangeService = new ExchangeService(
            nbpRatesService,
            walletService
        );

        RatesResponse rates = new RatesResponse(
            "2026-12-11",
            "240/C/NBP/2026",
            List.of(
                new RatesResponse.Rate(
                    "EUR",
                    "euro",
                    new BigDecimal("4.1500"),
                    new BigDecimal("4.2500")
                )
            )
        );

        when(nbpRatesService.getLatestRates())
            .thenReturn(rates);
    }

    @Test
    void shouldCalculateBuyUsingAskRate() {

        ExchangeRequest request = new ExchangeRequest(
            "BUY",
            "EUR",
            new BigDecimal("100.00")
        );

        ExchangeQuote quote =
            exchangeService.quote(request);

        assertEquals("PLN", quote.fromCurrency());
        assertEquals("EUR", quote.toCurrency());

        assertEquals(
            new BigDecimal("425.00"),
            quote.fromAmount()
        );

        assertEquals(
            new BigDecimal("100.00"),
            quote.toAmount()
        );

        assertEquals(
            new BigDecimal("4.2500"),
            quote.appliedRate()
        );

        verifyNoInteractions(walletService);
    }

    @Test
    void shouldCalculateSellUsingBidRate() {

        ExchangeRequest request = new ExchangeRequest(
            "SELL",
            "EUR",
            new BigDecimal("100.00")
        );

        ExchangeQuote quote =
            exchangeService.quote(request);

        assertEquals("EUR", quote.fromCurrency());
        assertEquals("PLN", quote.toCurrency());

        assertEquals(
            new BigDecimal("100.00"),
            quote.fromAmount()
        );

        assertEquals(
            new BigDecimal("415.00"),
            quote.toAmount()
        );

        assertEquals(
            new BigDecimal("4.1500"),
            quote.appliedRate()
        );
    }

    @Test
    void shouldRoundAmountToTwoDecimalPlaces() {

        ExchangeRequest request = new ExchangeRequest(
            "BUY",
            "EUR",
            new BigDecimal("1.23")
        );

        ExchangeQuote quote =
            exchangeService.quote(request);

        assertEquals(
            new BigDecimal("5.23"),
            quote.fromAmount()
        );
    }

    @Test
    void shouldRejectUnsupportedCurrency() {

        ExchangeRequest request = new ExchangeRequest(
            "BUY",
            "JPY",
            new BigDecimal("100.00")
        );

        ResponseStatusException exception =
            assertThrows(
                ResponseStatusException.class,
                () -> exchangeService.quote(request)
            );

        assertEquals(
            400,
            exception.getStatusCode().value()
        );
    }

    @Test
    void shouldRejectChangedRate() {

        ExchangeRequest exchange = new ExchangeRequest(
            "BUY",
            "EUR",
            new BigDecimal("100.00")
        );

        ExchangeConfirmRequest request =
            new ExchangeConfirmRequest(
                exchange,
                new BigDecimal("4.0000"),
                "240/C/NBP/2026"
            );

        ResponseStatusException exception =
            assertThrows(
                ResponseStatusException.class,
                () -> exchangeService.execute(1L, request)
            );

        assertEquals(
            409,
            exception.getStatusCode().value()
        );

        verifyNoInteractions(walletService);
    }

    @Test
    void shouldRejectChangedTableNumber() {

        ExchangeRequest exchange = new ExchangeRequest(
            "BUY",
            "EUR",
            new BigDecimal("100.00")
        );

        ExchangeConfirmRequest request =
            new ExchangeConfirmRequest(
                exchange,
                new BigDecimal("4.2500"),
                "239/C/NBP/2026"
            );

        ResponseStatusException exception =
            assertThrows(
                ResponseStatusException.class,
                () -> exchangeService.execute(1L, request)
            );

        assertEquals(
            409,
            exception.getStatusCode().value()
        );

        verifyNoInteractions(walletService);
    }

    @Test
    void shouldExecuteExchangeWhenRateIsUnchanged() {

        ExchangeRequest exchange = new ExchangeRequest(
            "BUY",
            "EUR",
            new BigDecimal("100.00")
        );

        ExchangeConfirmRequest request =
            new ExchangeConfirmRequest(
                exchange,
                new BigDecimal("4.2500"),
                "240/C/NBP/2026"
            );

        ExchangeQuote quote =
            exchangeService.quote(exchange);

        TransactionResponse expected =
            new TransactionResponse(
                1L,
                "BUY",
                "PLN",
                "EUR",
                new BigDecimal("425.00"),
                new BigDecimal("100.00"),
                new BigDecimal("4.2500"),
                "2026-12-12T10:00:00Z"
            );

        when(walletService.executeExchange(1L, quote))
            .thenReturn(expected);

        TransactionResponse result =
            exchangeService.execute(1L, request);

        assertEquals(expected, result);

        verify(walletService)
            .executeExchange(1L, quote);
    }
}
