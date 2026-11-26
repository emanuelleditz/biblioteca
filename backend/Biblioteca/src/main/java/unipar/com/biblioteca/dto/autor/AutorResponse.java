package unipar.com.biblioteca.dto.autor;

import unipar.com.biblioteca.model.Autor;

public record AutorResponse(Long id, String nome) {
    public static AutorResponse de(Autor autor) {
        return new AutorResponse(autor.getId(), autor.getNome());
    }
}