package pl.kantor.controller;

import java.time.LocalDate;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import pl.kantor.dto.RatesResponse;
import pl.kantor.dto.RateHistoryResponse;
import pl.kantor.service.NbpRatesService;

@RestController
@RequestMapping("/api/rates")
public class RatesController {

    private final NbpRatesService ratesService;

    public RatesController(NbpRatesService ratesService) {
        this.ratesService = ratesService;
    }

    @GetMapping
    public RatesResponse getLatestRates() {
        return ratesService.getLatestRates();
    }

    @GetMapping("/history")
    public RateHistoryResponse getHistory(
        @RequestParam String currency,

        @RequestParam
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate from,

        @RequestParam
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate to
    ) {
        return ratesService.getHistory(
            currency,
            from,
            to
        );
    }
}
