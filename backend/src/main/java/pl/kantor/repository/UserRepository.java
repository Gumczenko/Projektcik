package pl.kantor.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.kantor.entity.User;

public interface UserRepository
        extends JpaRepository<User, Long> {

    boolean existsByEmail(String email);
}
