# Códigos que o Servidor pode devolver e seus significados

Todas as respostas retornam o código no campo `"msg-code"`.

---

## Geral

- `0`: Sucesso na operação (`200` / `201`)
- `1`: Erro Interno do Servidor (`500`)
- `2`: Dados ou query inválidos/incorretos (`400`)

## Usuário e Autenticação

- `3`: Email já cadastrado no Lunaris (`409`)
- `4`: Username já cadastrado no Lunaris (`409`)
- `5`: Login ou senha inválidos (`401`)
- `6`: Cookie/sessão ausente ou inválido (`401`)
- `7`: Nenhum campo enviado para editar o usuário (`400`)
- `8`: Impossível mudar a senha sem enviar a senha atual (`400`)
- `9`: Senha atual inválida para realizar a troca da senha (`401`)
- `10`: Senha inválida para excluir conta (`401`)

## Recursos Não Encontrados

- `11`: Rota não encontrada (`404`)
- `12`: Usuário não encontrado (`404`)
- `13`: Dispositivo não encontrado (`404`)
- `14`: Nenhum dispositivo encontrado para revogar (`404`)

## Upload de Imagens

- `15`: Nenhuma imagem enviada (`400`)
- `16`: Tipo de arquivo não permitido (`415`)
- `17`: Arquivo excede o limite de tamanho permitido (`413`)
- `18`: Erro ao processar o envio da imagem (`400`)
