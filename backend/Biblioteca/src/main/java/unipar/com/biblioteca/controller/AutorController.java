package unipar.com.biblioteca.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import unipar.com.biblioteca.dto.autor.AutorRequest;
import unipar.com.biblioteca.dto.autor.AutorResponse;
import unipar.com.biblioteca.dto.livro.LivroResponse;
import unipar.com.biblioteca.service.AutorService;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/autores")
@CrossOrigin("http://localhost:4200")
public class AutorController {
    private final AutorService autores;

    public AutorController(AutorService autores) {
        this.autores = autores;
    }

    @GetMapping
    public List<AutorResponse> listar(@RequestParam(required = false) String nome) {
        return autores.listar(nome);
    }

    @GetMapping("/{id}")
    public AutorResponse buscarPorId(@PathVariable Long id) {
        return autores.buscarPorId(id);
    }

    @GetMapping("/{id}/livros")
    public List<LivroResponse> listarLivros(@PathVariable Long id) {
        return autores.listarLivros(id);
    }

    @PostMapping
    public ResponseEntity<AutorResponse> criar(@RequestBody AutorRequest request) {
        var criado = autores.criar(request);
        return ResponseEntity.created(URI.create("/autores/" + criado.id())).body(criado);
    }

    @PutMapping("/{id}")
    public AutorResponse atualizar(@PathVariable Long id, @RequestBody AutorRequest request) {
        return autores.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        autores.excluir(id);
        return ResponseEntity.noContent().build();
    }
}