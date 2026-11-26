package unipar.com.biblioteca.dto.usuario;

import unipar.com.biblioteca.model.Usuario;

public record UsuarioResponse(Long id, String nome, String usuario) {
    public static UsuarioResponse de(Usuario usuario){
        return new UsuarioResponse(usuario.getId(), usuario.getNome(), usuario.getUsuario());
    }
}
