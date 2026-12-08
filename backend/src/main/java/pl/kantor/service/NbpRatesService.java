
package pl.kantor.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import pl.kantor.dto.RatesResponse;
import pl.kantor.dto.RateHistoryResponse;

@Service
public class NbpRatesService {

    private static final List<String> SUPPORTED =
        List.of("EUR", "USD", "GBP", "CHF");

    private final RestClient restClient;
    private final String table;

    public NbpRatesService(
        @Value("${app.nbp.base-url}") String baseUrl,
        @Value("${app.nbp.table:C}") String table
    ) {
        this.restClient = RestClient.builder()
            .baseUrl(baseUrl)
            .defaultHeader(
                HttpHeaders.ACCEPT,
                MediaType.APPLICATION_JSON_VALUE
            )
            .build();

        this.table = table;
    }

    public RatesResponse getLatestRates() {

        try {
            NbpTable[] tables = restClient.get()
                .uri(
                    "/exchangerates/tables/{table}/?format=json",
                    table
                )
                .retrieve()
                .body(NbpTable[].class);

            if (tables == null || tables.length == 0) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "NBP nie zwrocilo tabeli kursow"
                );
            }

            NbpTable latest = tables[0];

            if (latest.rates() == null) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Tabela NBP nie zawiera kursow"
                );
            }

            List<RatesResponse.Rate> result =
                new ArrayList<>();

            for (String code : SUPPORTED) {

                NbpTableRate found = latest.rates()
                    .stream()
                    .filter(rate -> code.equals(rate.code()))
                    .findFirst()
                    .orElseThrow(() ->
                        new ResponseStatusException(
                            HttpStatus.BAD_GATEWAY,
                            "Brak kursu waluty " + code
                        )
                    );

                result.add(
                    new RatesResponse.Rate(
                        found.code(),
                        found.currency(),
                        found.bid(),
                        found.ask()
                    )
                );
            }

            return new RatesResponse(
                latest.effectiveDate(),
                latest.no(),
                result
            );

        } catch (RestClientException ex) {
            throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "Nie mozna pobrac kursow z NBP",
                ex
            );
        }
    }

    public RateHistoryResponse getHistory(
        String currency,
        LocalDate from,
        LocalDate to
    ) {

        String code = currency
            .trim()
            .toUpperCase(Locale.ROOT);

        if (!SUPPORTED.contains(code)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Nieobslugiwana waluta"
            );
        }

        if (from.isAfter(to)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Data poczatkowa jest po koncowej"
            );
        }

        LocalDate today = LocalDate.now(
            ZoneId.of("Europe/Warsaw")
        );

        if (to.isAfter(today)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Nie mozna pobierac przyszlych kursow"
            );
        }

        if (ChronoUnit.DAYS.between(from, to) > 92) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Maksymalny zakres to 93 dni"
            );
        }

        try {
            NbpCurrencyHistory history = restClient.get()
                .uri(
                    "/exchangerates/rates/{table}/{code}/{from}/{to}/?format=json",
                    table,
                    code,
                    from.toString(),
                    to.toString()
                )
                .retrieve()
                .body(NbpCurrencyHistory.class);

            if (history == null || history.rates() == null) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Nieprawidlowa odpowiedz NBP"
                );
            }

            List<RateHistoryResponse.Rate> results =
                history.rates()
                    .stream()
                    .map(rate ->
                        new RateHistoryResponse.Rate(
                            rate.effectiveDate(),
                            rate.no(),
                            rate.bid(),
                            rate.ask()
                        )
                    )
                    .toList();

            return new RateHistoryResponse(
                code,
                from.toString(),
                to.toString(),
                results
            );

        } catch (HttpClientErrorException.NotFound ex) {
            // NBP zwraca 404, gdy w okresie nie ma notowan.
            return new RateHistoryResponse(
                code,
                from.toString(),
                to.toString(),
                List.of()
            );

        } catch (RestClientException ex) {
            throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "Nie mozna pobrac historii z NBP",
                ex
            );
        }
    }

    // Struktura odpowiedzi aktualnej tabeli C NBP

    public record NbpTable(
        String table,
        String no,
        String tradingDate,
        String effectiveDate,
        List<NbpTableRate> rates
    ) {}

    public record NbpTableRate(
        String currency,
        String code,
        BigDecimal bid,
        BigDecimal ask
    ) {}

    // Struktura odpowiedzi historycznej NBP

    public record NbpCurrencyHistory(
        String table,
        String currency,
        String code,
        List<NbpHistoryRate> rates
    ) {}

    public record NbpHistoryRate(
        String no,
        String effectiveDate,
        BigDecimal bid,
        BigDecimal ask
    ) {}
}
