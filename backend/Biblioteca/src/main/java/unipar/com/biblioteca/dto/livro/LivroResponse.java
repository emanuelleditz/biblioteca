package unipar.com.biblioteca.dto.livro;

import unipar.com.biblioteca.model.Livro;

public record LivroResponse(
        Long id,
        String titulo,
        Integer anoPublicacao,
        boolean disponivel,
        Long autorId,
        String autorNome
) {
    public static LivroResponse de(Livro livro) {
        return new LivroResponse(
                livro.getId(),
                livro.getTitulo(),
                livro.getAnoPublicacao(),
                livro.isDisponivel(),
                livro.getAutor().getId(),
                livro.getAutor().getNome()
        );
    }
}