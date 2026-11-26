package unipar.com.biblioteca.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import unipar.com.biblioteca.model.Usuario;

import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByUsuario(String usuario);
    boolean existsByUsuario(String usuario);
}
