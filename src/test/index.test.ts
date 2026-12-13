import app from "../app.js"
import { TestesUsuario } from "./tests/usuario.steps.js";
import RandExp from '@unabandoned/randexp';
import { randomBytes } from "node:crypto"

// primeira vez usando o vitest e supertest
// aqui no contexto vou guardar o cookie que é basicamente o meio principal 
export interface contextoProps {
    cookie: string | undefined,
    senha: string | undefined,
    login: string | undefined
}
const contexto: contextoProps = {
    cookie: undefined,
    senha: undefined,
    login: undefined
}

// Dados pra criação do usuario de teste
export const GerarUsernameRegex = new RandExp(/^[a-zA-Z0-9]{10,15}$/)
export const GerarSenhaRegex = new RandExp(/[A-Z]{1}[a-z]{1}[0-9]{1}[!@#$%&*]{1}[A-Za-z0-9!@#$%&*]{4,21}/)

const CadastroDados = {
    app,
    email: `usuarioteste_${randomBytes(24).toString("hex")}@email.com`,
    nome: `usuarioteste_${randomBytes(12).toString("hex")}`,
    username: `teste${GerarUsernameRegex.gen()}`,
    senha: GerarSenhaRegex.gen()
}

// testa o fluxo de cadastro e autenticação
TestesUsuario.CadastroeAutenticacao(CadastroDados, contexto)

// testa o fluxo de obtenção e edição dos dados do usuario
TestesUsuario.DadosUsuario(app, contexto)

// testa e exclui o usuario
TestesUsuario.excluirUsuario(app, contexto)


