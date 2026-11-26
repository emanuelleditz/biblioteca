package unipar.com.biblioteca.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import unipar.com.biblioteca.dto.usuario.UsuarioRequest;
import unipar.com.biblioteca.dto.usuario.UsuarioResponse;
import unipar.com.biblioteca.model.Usuario;
import unipar.com.biblioteca.repository.UsuarioRepository;

import java.util.List;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder password;

    public UsuarioService(UsuarioRepository usuario, PasswordEncoder password) {
        this.usuarios = usuario;
        this.password = password;
    }

    public List<UsuarioResponse> listar(){
        return usuarios.findAll().stream().map(UsuarioResponse::de).toList();
    }

    public UsuarioResponse buscarPorId(Long id){
        return UsuarioResponse.de(obter(id));
    }

    public UsuarioResponse criar(UsuarioRequest request){
        validar(request);
        if (usuarios.existsByUsuario(request.usuario())){
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Nome do usuário já cadastrado");
        }
        var usuario = new Usuario(request.nome(), request.usuario(), password.encode(request.senha()));
        return UsuarioResponse.de(usuarios.save(usuario));
    }

    public UsuarioResponse atualizar(Long id, UsuarioRequest request){
        validar(request);
        var usuario = obter(id);
        if (!usuario.getUsuario().equals(request.usuario()) && usuarios.existsByUsuario(request.usuario())){
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Nome do usuário já cadastrado");
        }
        usuario.atualizar(request.nome(), request.usuario(), password.encode(request.senha()));
        return UsuarioResponse.de(usuarios.save(usuario));
    }

    public void excluir(Long id){
        usuarios.delete(obter(id));
    }

    private Usuario obter(Long id){
        return usuarios.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Usuário não encontrado"));
    }

    private void validar(UsuarioRequest request){
        if (request == null || vazio(request.nome()) || vazio(request.usuario()) ||
                vazio(request.senha())){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "" +
                    "Nome, usuário e senha são obrigatórios");
        }
    }

    private boolean vazio(String valor){
        return valor == null || valor.isBlank();
    }
}
