package unipar.com.biblioteca.dto.livro;

public record LivroRequest(String titulo, Integer anoPublicacao, Long autorId) {}