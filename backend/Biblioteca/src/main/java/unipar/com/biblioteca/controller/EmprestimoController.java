package unipar.com.biblioteca.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import unipar.com.biblioteca.dto.emprestimo.EmprestimoRequest;
import unipar.com.biblioteca.dto.emprestimo.EmprestimoResponse;
import unipar.com.biblioteca.service.EmprestimoService;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/emprestimos")
@CrossOrigin("http://localhost:4200")
public class EmprestimoController {
    private final EmprestimoService emprestimos;

    public EmprestimoController(EmprestimoService emprestimos) {
        this.emprestimos = emprestimos;
    }

    @GetMapping
    public List<EmprestimoResponse> listar(@RequestParam(required = false) Long usuarioId,
                                           @RequestParam(required = false) Boolean abertos) {
        return emprestimos.listar(usuarioId, abertos);
    }

    @GetMapping("/{id}")
    public EmprestimoResponse buscarPorId(@PathVariable Long id) {
        return emprestimos.buscarPorId(id);
    }

    @PostMapping
    public ResponseEntity<EmprestimoResponse> criar(@RequestBody EmprestimoRequest request) {
        var criado = emprestimos.criar(request);
        return ResponseEntity.created(URI.create("/emprestimos/" + criado.id())).body(criado);
    }

    @PutMapping("/{id}")
    public EmprestimoResponse atualizar(@PathVariable Long id, @RequestBody EmprestimoRequest request) {
        return emprestimos.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        emprestimos.excluir(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/entrega")
    public EmprestimoResponse entregar(@PathVariable Long id) {
        return emprestimos.entregar(id);
    }
}