package unipar.com.biblioteca.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import unipar.com.biblioteca.dto.livro.LivroRequest;
import unipar.com.biblioteca.dto.livro.LivroResponse;
import unipar.com.biblioteca.model.Autor;
import unipar.com.biblioteca.model.Livro;
import unipar.com.biblioteca.repository.AutorRepository;
import unipar.com.biblioteca.repository.EmprestimoRepository;
import unipar.com.biblioteca.repository.LivroRepository;

import java.util.List;

@Service
public class LivroService {

    private final LivroRepository livros;
    private final AutorRepository autores;
    private final EmprestimoRepository emprestimos;

    public LivroService(LivroRepository livros, AutorRepository autores, EmprestimoRepository emprestimos) {
        this.livros = livros;
        this.autores = autores;
        this.emprestimos = emprestimos;
    }

    // GET /livros?titulo=...&ano=...  (os dois filtros são opcionais)
    public List<LivroResponse> listar(String titulo, Integer ano) {
        var filtro = titulo == null ? "" : titulo.trim();
        return livros.findByTituloContainingIgnoreCase(filtro).stream()
                .filter(livro -> ano == null || ano.equals(livro.getAnoPublicacao()))
                .map(LivroResponse::de)
                .toList();
    }

    public LivroResponse buscarPorId(Long id) {
        return LivroResponse.de(obter(id));
    }

    public LivroResponse criar(LivroRequest request) {
        validar(request);
        var autor = obterAutor(request.autorId());
        var livro = new Livro(request.titulo().trim(), request.anoPublicacao(), autor);
        return LivroResponse.de(livros.save(livro));
    }

    public LivroResponse atualizar(Long id, LivroRequest request) {
        validar(request);
        var livro = obter(id);
        var autor = obterAutor(request.autorId());
        livro.atualizar(request.titulo().trim(), request.anoPublicacao(), autor);
        return LivroResponse.de(livros.save(livro));
    }

    public void excluir(Long id) {
        var livro = obter(id);
        if (emprestimos.existsByLivroId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Livro possui empréstimos registrados e não pode ser excluído");
        }
        livros.delete(livro);
    }

    private Livro obter(Long id) {
        return livros.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Livro não encontrado"));
    }

    private Autor obterAutor(Long autorId) {
        return autores.findById(autorId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Autor não encontrado"));
    }

    private void validar(LivroRequest request) {
        if (request == null || request.titulo() == null || request.titulo().isBlank()
                || request.autorId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Título e autor são obrigatórios");
        }
    }
}