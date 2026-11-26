package unipar.com.biblioteca.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import unipar.com.biblioteca.dto.livro.LivroRequest;
import unipar.com.biblioteca.dto.livro.LivroResponse;
import unipar.com.biblioteca.service.LivroService;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/livros")
@CrossOrigin("http://localhost:4200")
public class LivroController {
    private final LivroService livros;

    public LivroController(LivroService livros) {
        this.livros = livros;
    }

    @GetMapping
    public List<LivroResponse> listar(@RequestParam(required = false) String titulo,
                                      @RequestParam(required = false) Integer ano) {
        return livros.listar(titulo, ano);
    }

    @GetMapping("/{id}")
    public LivroResponse buscarPorId(@PathVariable Long id) {
        return livros.buscarPorId(id);
    }

    @PostMapping
    public ResponseEntity<LivroResponse> criar(@RequestBody LivroRequest request) {
        var criado = livros.criar(request);
        return ResponseEntity.created(URI.create("/livros/" + criado.id())).body(criado);
    }

    @PutMapping("/{id}")
    public LivroResponse atualizar(@PathVariable Long id, @RequestBody LivroRequest request) {
        return livros.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        livros.excluir(id);
        return ResponseEntity.noContent().build();
    }
}