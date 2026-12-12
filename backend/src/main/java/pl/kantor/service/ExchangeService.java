package pl.kantor.service;

import java.math.BigDecimal;
import java.math.RoundingMode;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import pl.kantor.dto.ExchangeRequest;
import pl.kantor.dto.ExchangeQuote;
import pl.kantor.dto.ExchangeConfirmRequest;
import pl.kantor.dto.TransactionResponse;
import pl.kantor.dto.RatesResponse;

@Service
public class ExchangeService {

    private final NbpRatesService nbpRatesService;
    private final WalletService walletService;

    public ExchangeService(
        NbpRatesService nbpRatesService,
        WalletService walletService
    ) {
        this.nbpRatesService = nbpRatesService;
        this.walletService = walletService;
    }

    public ExchangeQuote quote(ExchangeRequest request) {

        RatesResponse rates =
            nbpRatesService.getLatestRates();

        RatesResponse.Rate currencyRate = rates.rates()
            .stream()
            .filter(rate ->
                rate.code().equals(request.currency())
            )
            .findFirst()
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Nieobslugiwana waluta"
                )
            );

        boolean buy = "BUY".equals(request.type());

        BigDecimal rate = buy
            ? currencyRate.ask()
            : currencyRate.bid();

        if (rate == null || rate.signum() <= 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "Nieprawidlowy kurs NBP"
            );
        }

        BigDecimal foreignAmount =
            request.amount().setScale(
                2,
                RoundingMode.UNNECESSARY
            );

        BigDecimal plnAmount = foreignAmount
            .multiply(rate)
            .setScale(2, RoundingMode.HALF_UP);

        if (plnAmount.signum() <= 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Kwota wymiany jest zbyt mala"
            );
        }

        return new ExchangeQuote(
            request.type(),
            request.currency(),
            foreignAmount,
            buy ? "PLN" : request.currency(),
            buy ? request.currency() : "PLN",
            buy ? plnAmount : foreignAmount,
            buy ? foreignAmount : plnAmount,
            rate,
            rates.tableNumber(),
            rates.effectiveDate()
        );
    }

    public TransactionResponse execute(
        Long userId,
        ExchangeConfirmRequest request
    ) {

        ExchangeQuote quote = quote(request.exchange());

        boolean rateChanged =
            quote.appliedRate()
                .compareTo(request.expectedRate()) != 0;

        boolean tableChanged =
            !quote.tableNumber()
                .equals(request.expectedTableNumber());

        if (rateChanged || tableChanged) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Kurs sie zmienil. Pobierz nowa wycene"
            );
        }

        return walletService.executeExchange(
            userId,
            quote
        );
    }
}
