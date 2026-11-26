package unipar.com.biblioteca.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import unipar.com.biblioteca.dto.emprestimo.EmprestimoRequest;
import unipar.com.biblioteca.dto.emprestimo.EmprestimoResponse;
import unipar.com.biblioteca.model.Emprestimo;
import unipar.com.biblioteca.model.Livro;
import unipar.com.biblioteca.model.Usuario;
import unipar.com.biblioteca.repository.EmprestimoRepository;
import unipar.com.biblioteca.repository.LivroRepository;
import unipar.com.biblioteca.repository.UsuarioRepository;

import java.time.LocalDate;
import java.util.List;

@Service
public class EmprestimoService {

    private final EmprestimoRepository emprestimos;
    private final LivroRepository livros;
    private final UsuarioRepository usuarios;

    public EmprestimoService(EmprestimoRepository emprestimos, LivroRepository livros,
                             UsuarioRepository usuarios) {
        this.emprestimos = emprestimos;
        this.livros = livros;
        this.usuarios = usuarios;
    }

    // GET /emprestimos?usuarioId=...&abertos=true  (os dois filtros são opcionais)
    public List<EmprestimoResponse> listar(Long usuarioId, Boolean abertos) {
        var lista = usuarioId == null ? emprestimos.findAll() : emprestimos.findByUsuarioId(usuarioId);
        return lista.stream()
                .filter(e -> !Boolean.TRUE.equals(abertos) || !e.isEntregue())
                .map(EmprestimoResponse::de)
                .toList();
    }

    public EmprestimoResponse buscarPorId(Long id) {
        return EmprestimoResponse.de(obter(id));
    }

    // @Transactional: as mudanças no livro (disponível ou não) são salvas junto com o empréstimo
    @Transactional
    public EmprestimoResponse criar(EmprestimoRequest request) {
        validar(request);
        var livro = obterLivro(request.livroId());
        var usuario = obterUsuario(request.usuarioId());

        if (!livro.isDisponivel()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Livro já está emprestado");
        }

        var emprestimo = new Emprestimo(livro, usuario, request.dataPrevistaDevolucao());
        return EmprestimoResponse.de(emprestimos.save(emprestimo));
    }

    @Transactional
    public EmprestimoResponse atualizar(Long id, EmprestimoRequest request) {
        validar(request);
        var emprestimo = obter(id);
        if (emprestimo.isEntregue()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Empréstimo já entregue não pode ser alterado");
        }

        var livro = obterLivro(request.livroId());
        var usuario = obterUsuario(request.usuarioId());
        boolean trocouLivro = !livro.getId().equals(emprestimo.getLivro().getId());
        if (trocouLivro && !livro.isDisponivel()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Livro já está emprestado");
        }

        emprestimo.atualizar(livro, usuario, request.dataPrevistaDevolucao());
        return EmprestimoResponse.de(emprestimos.save(emprestimo));
    }

    @Transactional
    public void excluir(Long id) {
        var emprestimo = obter(id);
        if (!emprestimo.isEntregue()) {
            emprestimo.getLivro().marcarComoDisponivel(); // o livro volta para a estante
        }
        emprestimos.delete(emprestimo);
    }

    // POST /emprestimos/{id}/entrega
    @Transactional
    public EmprestimoResponse entregar(Long id) {
        var emprestimo = obter(id);
        if (emprestimo.isEntregue()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Empréstimo já foi entregue");
        }
        emprestimo.entregar();
        return EmprestimoResponse.de(emprestimos.save(emprestimo));
    }

    private Emprestimo obter(Long id) {
        return emprestimos.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Empréstimo não encontrado"));
    }

    private Livro obterLivro(Long id) {
        return livros.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Livro não encontrado"));
    }

    private Usuario obterUsuario(Long id) {
        return usuarios.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Usuário não encontrado"));
    }

    private void validar(EmprestimoRequest request) {
        if (request == null || request.livroId() == null || request.usuarioId() == null
                || request.dataPrevistaDevolucao() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Livro, usuário e data prevista de devolução são obrigatórios");
        }
        if (request.dataPrevistaDevolucao().isBefore(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Data prevista de devolução não pode ser no passado");
        }
    }
}