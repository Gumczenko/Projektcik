package pl.kantor.integration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Map;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import pl.kantor.dto.LoginResponse;
import pl.kantor.dto.WalletBalanceResponse;

@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT
)
@ActiveProfiles("test")
class SecurityIntegrationTest {

    @LocalServerPort
    private int port;

    private RestClient client;

    @BeforeEach
    void setUp() {

        client = RestClient.builder()
            .baseUrl("http://localhost:" + port + "/api")
            .build();
    }

    // TEST 1 - Publiczny endpoint

    @Test
    void shouldAllowPublicHealthEndpoint() {

        var response = client.get()
            .uri("/health")
            .retrieve()
            .toBodilessEntity();

        assertEquals(
            200,
            response.getStatusCode().value()
        );
    }

    // TEST 2 - Portfel bez JWT

    @Test
    void shouldRejectWalletWithoutToken() {

        RestClientResponseException exception =
            assertThrows(
                RestClientResponseException.class,
                () -> client.get()
                    .uri("/wallet")
                    .retrieve()
                    .toBodilessEntity()
            );

        assertEquals(
            401,
            exception.getStatusCode().value()
        );
    }

    // TEST 3 - Doladowanie bez JWT

    @Test
    void shouldRejectTopUpWithoutToken() {

        RestClientResponseException exception =
            assertThrows(
                RestClientResponseException.class,
                () -> client.post()
                    .uri("/wallet/top-up")
                    .body(Map.of("amount", 100))
                    .retrieve()
                    .toBodilessEntity()
            );

        assertEquals(
            401,
            exception.getStatusCode().value()
        );
    }

    // TEST 4 - Historia bez JWT

    @Test
    void shouldRejectHistoryWithoutToken() {

        RestClientResponseException exception =
            assertThrows(
                RestClientResponseException.class,
                () -> client.get()
                    .uri("/transactions")
                    .retrieve()
                    .toBodilessEntity()
            );

        assertEquals(
            401,
            exception.getStatusCode().value()
        );
    }

    // TEST 5 - Nieprawidlowy token

    @Test
    void shouldRejectInvalidToken() {

        RestClientResponseException exception =
            assertThrows(
                RestClientResponseException.class,
                () -> client.get()
                    .uri("/wallet")
                    .header(
                        "Authorization",
                        "Bearer invalid-token"
                    )
                    .retrieve()
                    .toBodilessEntity()
            );

        assertEquals(
            401,
            exception.getStatusCode().value()
        );
    }

    // TEST 6 - Rejestracja, logowanie i portfel

    @Test
    void shouldRegisterLoginAndAccessWallet() {

        String email =
            UUID.randomUUID() + "@example.com";

        String password = "TestHaslo123!";

        Map<String, String> credentials = Map.of(
            "email", email,
            "password", password
        );

        var registration = client.post()
            .uri("/auth/register")
            .body(credentials)
            .retrieve()
            .toBodilessEntity();

        assertEquals(
            201,
            registration.getStatusCode().value()
        );

        LoginResponse login = client.post()
            .uri("/auth/login")
            .body(credentials)
            .retrieve()
            .body(LoginResponse.class);

        assertNotNull(login);
        assertNotNull(login.token());
        assertFalse(login.token().isBlank());

        WalletBalanceResponse[] wallet = client.get()
            .uri("/wallet")
            .header(
                "Authorization",
                "Bearer " + login.token()
            )
            .retrieve()
            .body(WalletBalanceResponse[].class);

        assertNotNull(wallet);
        assertEquals(5, wallet.length);
    }
}
