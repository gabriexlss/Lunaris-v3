import { describe, it, expect } from "vitest"
import request from "supertest"
import type { Express } from "express"
import type { Dispositivos, Usuario } from "../../db/schema.js";
import { GerarSenhaRegex, type contextoProps } from "../index.test.js";
import { randomBytes } from "crypto";

interface CadastroeAutenticacaoProps {
    app: Express
    email: string
    nome: string
    username: string
    senha: string
}

export const TestesUsuario = {
    // esse teste vai cuidar do cadastro e da autenticação basica.
    CadastroeAutenticacao: ({ app, email, nome, username, senha }: CadastroeAutenticacaoProps, contexto: contextoProps) => {
        describe("Usuario: Cadastro e Autenticação", () => {
            // criar usuario e guardar o token no cabeçalho
            it('Criar usuario e guardar cookie', async () => {
                const res = await request(app).post("/usuario").send(
                    {
                        email,
                        nome,
                        username,
                        senha
                    }
                )
                if(res.status === 400){
                    console.log(res.body)
                }

                // verifica se o status veio 201
                expect(res.status).toBe(201)

                // coloca o(s) cookie(s) na constante e verifica se cookie nao veio undefined
                const setCookie = res.headers["set-cookie"];
                expect(setCookie).toBeDefined();

                // verifica se cookie veio como um array e nao undefined
                const listaCookies = Array.isArray(setCookie) ? setCookie : [setCookie];
                const cookieSessao: string | undefined = listaCookies.find((item) => item?.startsWith("sessao_token="));
                expect(cookieSessao).toBeDefined();

                // podem vir varias coisas, então vou extrair so o sessao_token
                const token = cookieSessao!.split(";")[0];

                // por fim, verifica se o token não veio undefined e guarda na variavel
                if(!token){
                    throw new Error()
                }
                contexto.senha = senha
                contexto.cookie = token
                contexto.login = username
            })

            // verifica se os unique estão funcionando tentando cadastrar o mesmo usuario
            it('Testar Unique de Email e Username', async () => {
                const res = await request(app).post("/usuario").send(
                    {
                        email,
                        nome,
                        username,
                        senha
                    }
                )
                // verifica se o status veio 409 (conflict)
                expect(res.status).toBe(409)
            })

            // verifica se ta obtendo os dispostivos
            it('Obter dispositivos', async () => {
                // verifica se tem cookie
                if(!contexto.cookie){
                    throw new Error("Sem Cookie")
                }

                const res = await request(app)
                .get("/usuario/autenticacao")
                .set("Cookie", [contexto.cookie])
                .send()
                // verifica se o status veio ok
                expect(res.status).toBe(200)

                const dispositivos: Dispositivos[] = res.body.dispositivos

                // verifica se veio pelo menos UM Item
                expect(dispositivos.length).toBeGreaterThan(0)
            })

            // desloga o usuario atual
            it('Deslogar usuario', async () => {
                // verifica se tem cookie
                if(!contexto.cookie){
                    throw new Error("Sem Cookie")
                }

                const res = await request(app)
                .delete("/usuario/autenticacao")
                .set("Cookie", [contexto.cookie])
                .send()
                // verifica se o status veio ok
                expect(res.status).toBe(200)

            })

            // checa se os usuarios deslogados não estão conseguindo acessar partes protegidas pelo middleware
            it('Verificar se usuarios deslogados tem acesso indevido', async () => {
                // verifica se tem cookie
                if(!contexto.cookie){
                    throw new Error("Sem Cookie")
                }

                const res = await request(app)
                .get("/usuario/autenticacao")
                .set("Cookie", [contexto.cookie])
                .send()

                // verifica se o status veio 401 (unauthorized)
                expect(res.status).toBe(401)
            })

            // tenta realizar o login usando email
            it('Realizando Login', async () => {
                const res = await request(app).post("/usuario/autenticacao").send(
                    {
                        login: email,
                        senha
                    }
                )
                if(res.status === 400){
                    console.log(res.body)
                }

                // verifica se o status veio ok
                expect(res.status).toBe(200)

                // coloca o(s) cookie(s) na constante e verifica se cookie nao veio undefined
                const setCookie = res.headers["set-cookie"];
                expect(setCookie).toBeDefined();

                // verifica se cookie veio como um array e nao undefined
                const listaCookies = Array.isArray(setCookie) ? setCookie : [setCookie];
                const cookieSessao: string | undefined = listaCookies.find((item) => item?.startsWith("sessao_token="));
                expect(cookieSessao).toBeDefined();

                // podem vir varias coisas, então vou extrair so o sessao_token
                const token = cookieSessao!.split(";")[0];

                // por fim, verifica se o token não veio undefined e guarda na variavel
                if(!token){
                    throw new Error()
                }
                contexto.cookie = token
            })

            // tenta realizar o login usando o username
            it('Realizando Login com username', async () => {
                const res = await request(app).post("/usuario/autenticacao").send(
                    {
                        login: username,
                        senha
                    }
                )
                if(res.status === 400){
                    console.log(res.body)
                }

                // verifica se o status veio ok
                expect(res.status).toBe(200)
            })

            it('Tentando realizar login com email incorreto', async () => {
                const res = await request(app).post("/usuario/autenticacao").send(
                    {
                        login: `a${email}`,
                        senha
                    }
                )
                if(res.status === 400){
                    console.log(res.body)
                }

                expect(res.status).toBe(401)
            })

            it('Tentando realizar login com login incorreto', async () => {
                const res = await request(app).post("/usuario/autenticacao").send(
                    {
                        login: `a${username}`,
                        senha
                    }
                )
                if(res.status === 400){
                    console.log(res.body)
                }

                expect(res.status).toBe(401)
            })

            it('Tentando realizar login com senha incorreta', async () => {
                const res = await request(app).post("/usuario/autenticacao").send(
                    {
                        login: email,
                        senha: `a${senha}`
                    }
                )
                if(res.status === 400){
                    console.log(res.body)
                }

                expect(res.status).toBe(401)
            })
        })
    },
    DadosUsuario: (app: Express, contexto: contextoProps) => {
        describe("Usuario: Obtenção e Manipulação de dados.", () => {
            it('Obter Usuario', async () => {
                // verifica se tem cookie
                if(!contexto.cookie){
                    throw new Error("Sem Cookie")
                }
                if(!contexto.login){
                    throw new Error("Sem Login")
                }

                const res = await request(app)
                .get("/usuario")
                .set("Cookie", [contexto.cookie])
                .send()
                // verifica se o status veio ok
                expect(res.status).toBe(200)

                const usuario: Usuario | undefined = res.body.usuario

                // verifica se o usuario veio
                expect(usuario).toBeTruthy()
                expect(usuario?.nome).toBeTruthy()
                expect(usuario?.username).toBe(contexto.login)
            })

            it('Editar um campo do usuario', async () => {
                // verifica se tem cookie
                if(!contexto.cookie){
                    throw new Error("Sem Cookie")
                }
                const nomeNovo = `usuarioteste_${randomBytes(12).toString("hex")}`

                const res = await request(app)
                .patch("/usuario")
                .set("Cookie", [contexto.cookie])
                .send({
                    nome: nomeNovo
                })
                // verifica se o status veio ok
                expect(res.status).toBe(200)

                // verifica se o nome realmente foi alterado
                expect(res.body.usuario.nome).toBe(nomeNovo)
            })

            it('Editar dois campos do usuario', async () => {
                // verifica se tem cookie
                if(!contexto.cookie){
                    throw new Error("Sem Cookie")
                }
                const nomeNovo = `usuarioteste_${randomBytes(12).toString("hex")}`
                const emailNovo = `usuarioteste_${randomBytes(24).toString("hex")}@email.com`

                const res = await request(app)
                .patch("/usuario")
                .set("Cookie", [contexto.cookie])
                .send({
                    nome: nomeNovo,
                    email: emailNovo
                })
                // verifica se o status veio ok
                expect(res.status).toBe(200)

                // verifica se o nome realmente foi alterado
                expect(res.body.usuario.nome).toBe(nomeNovo)

                // verifica se o email foi alterado
                expect(res.body.usuario.email).toBe(emailNovo)
            })

            it('Editar senha sem enviar senha atual', async () => {
                // verifica se tem cookie
                if(!contexto.cookie){
                    throw new Error("Sem Cookie")
                }

                const res = await request(app)
                .patch("/usuario")
                .set("Cookie", [contexto.cookie])
                .send({
                    senha: GerarSenhaRegex.gen(),
                })
                // verifica se o status veio ok
                expect(res.status).toBe(400)
            })

            it('Editar senha sem enviar senha atual', async () => {
                // verifica se tem cookie
                if(!contexto.cookie){
                    throw new Error("Sem Cookie")
                }

                const res = await request(app)
                .patch("/usuario")
                .set("Cookie", [contexto.cookie])
                .send({
                    senha: GerarSenhaRegex.gen(),
                })
                // verifica se o status veio bad request
                expect(res.status).toBe(400)
            })

            it('Editar senha errando a senha atual', async () => {
                // verifica se tem cookie
                if(!contexto.cookie){
                    throw new Error("Sem Cookie")
                }

                const res = await request(app)
                .patch("/usuario")
                .set("Cookie", [contexto.cookie])
                .send({
                    senha: GerarSenhaRegex.gen(),
                    senhaAtual: GerarSenhaRegex.gen()
                })
                // verifica se o status veio unauthorized
                expect(res.status).toBe(401)
            })

            it('Editar senha e tentando fazer login com a senha nova', async () => {
                // verifica se tem cookie
                if(!contexto.cookie){
                    throw new Error("Sem Cookie")
                }
                if(!contexto.senha){
                    throw new Error("Sem Senha")
                }
                if(!contexto.login){
                    throw new Error("Sem Login")
                }
                const senhaNova = GerarSenhaRegex.gen()
                const res = await request(app)
                .patch("/usuario")
                .set("Cookie", [contexto.cookie])
                .send({
                    senha: senhaNova,
                    senhaAtual: contexto.senha
                })
                // verifica se o status veio ok
                expect(res.status).toBe(200)

                const login = await request(app).post("/usuario/autenticacao").send(
                    {
                        login: contexto.login,
                        senha: senhaNova
                    }
                )

                // verifica se o login novo foi bem sucedido
                expect(login.status).toBe(200)

                // coloca o(s) cookie(s) na constante e verifica se cookie nao veio undefined
                const setCookie = login.headers["set-cookie"];
                expect(setCookie).toBeDefined();

                // verifica se cookie veio como um array e nao undefined
                const listaCookies = Array.isArray(setCookie) ? setCookie : [setCookie];
                const cookieSessao: string | undefined = listaCookies.find((item) => item?.startsWith("sessao_token="));
                expect(cookieSessao).toBeDefined();

                // podem vir varias coisas, então vou extrair so o sessao_token
                const token = cookieSessao!.split(";")[0];

                // por fim, verifica se o token não veio undefined e guarda na variavel
                if(!token){
                    throw new Error()
                }
                // atualizando o context
                contexto.cookie = token
                contexto.senha = senhaNova
            })
        })
    },
    excluirUsuario: (app: Express, contexto: contextoProps) => {
        describe("Usuario: Exclusão", () => {
            it('Exclusão do usuario e validação', async () => {
                // verifica se tem cookie
                if(!contexto.cookie){
                    throw new Error("Sem Cookie")
                }
                if(!contexto.senha){
                    throw new Error("Sem Senha")
                }
                if(!contexto.login){
                    throw new Error("Sem Login")
                }

                const res = await request(app)
                .delete("/usuario")
                .set("Cookie", [contexto.cookie])
                .send({
                    senha: contexto.senha
                })
                // verifica se o status veio ok
                expect(res.status).toBe(200)

                const dados = await request(app)
                .get("/usuario")
                .set("Cookie", [contexto.cookie])
                .send()

                // verifica se não foi possivel obter os dados
                expect(dados.status).toBe(401)

                const login = await request(app).post("/usuario/autenticacao").send(
                    {
                        login: contexto.login,
                        senha: contexto.senha
                    }
                )

                // verifica se o login falhou
                expect(login.status).toBe(401)

                contexto.cookie = undefined
                contexto.senha = undefined
                contexto.login = undefined
            })
        })
    }
}