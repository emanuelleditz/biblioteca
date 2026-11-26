package unipar.com.biblioteca.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import unipar.com.biblioteca.dto.autor.AutorRequest;
import unipar.com.biblioteca.dto.autor.AutorResponse;
import unipar.com.biblioteca.dto.livro.LivroResponse;
import unipar.com.biblioteca.model.Autor;
import unipar.com.biblioteca.repository.AutorRepository;
import unipar.com.biblioteca.repository.LivroRepository;

import java.util.List;

@Service
public class AutorService {

    private final AutorRepository autores;
    private final LivroRepository livros;

    public AutorService(AutorRepository autores, LivroRepository livros) {
        this.autores = autores;
        this.livros = livros;
    }

    // GET /autores?nome=...  (sem filtro, lista todos)
    public List<AutorResponse> listar(String nome) {
        var filtro = nome == null ? "" : nome.trim();
        return autores.findByNomeContainingIgnoreCase(filtro).stream()
                .map(AutorResponse::de)
                .toList();
    }

    public AutorResponse buscarPorId(Long id) {
        return AutorResponse.de(obter(id));
    }

    // GET /autores/{id}/livros  (consulta no path exigida pelo trabalho)
    public List<LivroResponse> listarLivros(Long id) {
        obter(id); // 404 se o autor não existir
        return livros.findByAutorId(id).stream()
                .map(LivroResponse::de)
                .toList();
    }

    public AutorResponse criar(AutorRequest request) {
        validar(request);
        return AutorResponse.de(autores.save(new Autor(request.nome().trim())));
    }

    public AutorResponse atualizar(Long id, AutorRequest request) {
        validar(request);
        var autor = obter(id);
        autor.atualizar(request.nome().trim());
        return AutorResponse.de(autores.save(autor));
    }

    public void excluir(Long id) {
        var autor = obter(id);
        if (livros.existsByAutorId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Autor possui livros cadastrados e não pode ser excluído");
        }
        autores.delete(autor);
    }

    private Autor obter(Long id) {
        return autores.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Autor não encontrado"));
    }

    private void validar(AutorRequest request) {
        if (request == null || request.nome() == null || request.nome().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nome é obrigatório");
        }
    }
}