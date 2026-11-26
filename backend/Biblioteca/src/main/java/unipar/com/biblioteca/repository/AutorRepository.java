package unipar.com.biblioteca.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import unipar.com.biblioteca.model.Autor;

import java.util.List;

public interface AutorRepository extends JpaRepository<Autor, Long> {
    List<Autor> findByNomeContainingIgnoreCase(String nome);
}