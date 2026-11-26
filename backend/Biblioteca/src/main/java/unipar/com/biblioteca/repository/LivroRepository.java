package unipar.com.biblioteca.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import unipar.com.biblioteca.model.Livro;

import java.util.List;

public interface LivroRepository extends JpaRepository<Livro, Long> {
    List<Livro> findByTituloContainingIgnoreCase(String titulo);
    List<Livro> findByAutorId(Long autorId);
    boolean existsByAutorId(Long autorId);
}