package pl.kantor.service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import pl.kantor.dto.LoginRequest;
import pl.kantor.dto.LoginResponse;
import pl.kantor.dto.RegisterRequest;
import pl.kantor.dto.RegisterResponse;
import pl.kantor.entity.User;
import pl.kantor.repository.UserRepository;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request) {

        String email = request.email()
            .trim()
            .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Email jest juz zarejestrowany"
            );
        }

        byte[] passwordBytes = request.password()
            .getBytes(StandardCharsets.UTF_8);

        if (passwordBytes.length > 72) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Haslo jest zbyt dlugie dla bcrypt"
            );
        }

        String hash = passwordEncoder.encode(
            request.password()
        );

        User user = new User(email, hash);

        try {
            User savedUser = userRepository.saveAndFlush(user);

            return new RegisterResponse(
                savedUser.getId(),
                savedUser.getEmail(),
                savedUser.getCreatedAt()
            );

        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Nie mozna zarejestrowac tego emaila"
            );
        }
    }

    public LoginResponse login(LoginRequest request) {

        String email = request.email()
            .trim()
            .toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Nieprawidlowy email lub haslo"
            ));

        if (!passwordEncoder.matches(
                request.password(),
                user.getPasswordHash()
        )) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Nieprawidlowy email lub haslo"
            );
        }

        String token = jwtService.generateToken(user);

        return new LoginResponse(
            token,
            "Bearer",
            jwtService.getExpirationSeconds(),
            user.getEmail()
        );
    }

    public RegisterResponse getCurrentUser(Long userId) {

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Uzytkownik nie istnieje"
            ));

        return new RegisterResponse(
            user.getId(),
            user.getEmail(),
            user.getCreatedAt()
        );
    }
}
