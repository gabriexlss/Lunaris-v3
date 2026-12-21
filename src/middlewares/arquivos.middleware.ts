import type { NextFunction, Request, Response } from "express"
import { fileTypeFromBuffer } from "file-type"
import multer from "multer"

const TIPOS_PERMITIDOS = new Set(["image/webp", "image/png"])
const TAMANHO_POR_ARQUIVO = 3 * 1024 * 1024 // 3MB

const criarMulter = (quantArquivos: number) =>
    multer({
        storage: multer.memoryStorage(),
        limits: {
            fileSize: TAMANHO_POR_ARQUIVO,
            files: quantArquivos,
        },
    })

const executarSingle = (req: Request, res: Response, campo: string) =>
    new Promise<void>((resolve, reject) => {
        criarMulter(1).single(campo)(req, res, (erro) => {
            if (erro) reject(erro)
            else resolve()
        })
    })

export const receberImagem = {
    unico:
        (campo = "imagem") =>
        async (req: Request, res: Response, next: NextFunction) => {
            try {
                // executa o multer pra encher o req.file
                await executarSingle(req, res, campo)

                // enche file e verifica se ele veio
                const file = req.file
                if (!file) {
                    return res.status(400).json({
                        msg: "Nenhuma Imagem enviada.",
                        "msg-code": 9,
                    })
                }

                // verifica se ele tem o tipo adequado
                const tipo = await fileTypeFromBuffer(file.buffer)
                if (!tipo || !TIPOS_PERMITIDOS.has(tipo.mime)) {
                    return res.status(415).json({
                        msg: "Tipo de arquivo não permitido.",
                        "msg-code": 10,
                    })
                }

                // salva no req
                req.imagem = {
                    arquivo: file.buffer,
                    tipo: tipo.ext,
                }

                return next()
            } catch (erro) {
                // se o erro for da instancia MulterErro, verifica se são um dos dois erros mais comuns, que é arquivo mt grande ou falha no processamento
                if (erro instanceof multer.MulterError) {
                    if (erro.code === "LIMIT_FILE_SIZE") {
                        return res.status(413).json({
                            msg: `Arquivo excede o limite de ${TAMANHO_POR_ARQUIVO / 1024 / 1024}`,
                            "msg-code": 11,
                        })
                    }
                    return res.status(400).json({
                        msg: "Erro ao processar o envio da imagem.",
                        "msg-code": 12,
                    })
                }

                console.error(erro)
                return res.status(500).json({
                    msg: "Erro Interno do Servidor.",
                    "msg-code": 1,
                })
            }
        },
}
