import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';

export function tratarErro(erro: HttpErrorResponse) {
  const doBackend: string | undefined = erro.error?.message;
  let mensagem: string;

  switch (erro.status) {
    case 0:
      mensagem = 'Não foi possível conectar ao servidor. Verifique se a API está rodando.';
      break;
    case 400:
      mensagem = doBackend || 'Dados inválidos. Confira os campos.';
      break;
    case 401:
      mensagem = 'Sua sessão expirou. Faça login novamente.';
      break;
    case 403:
      mensagem = 'Você não tem permissão para esta ação.';
      break;
    case 404:
      mensagem = doBackend || 'Registro não encontrado.';
      break;
    case 409:
      mensagem = doBackend || 'Operação não permitida.';
      break;
    default:
      mensagem = 'Erro no servidor. Tente novamente mais tarde.';
  }

  return throwError(() => new Error(mensagem));
}