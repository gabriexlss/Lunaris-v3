import type { NextFunction, Request, Response } from "express"

export const middlewareGlobalError = (erro: unknown, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
        next(erro)
        return
    }

    // registra isso no console
    console.error(`Erro não tratado na rota ${req.originalUrl} com o método ${req.method} \n Erro: `, erro)

    // devolve o usuario
    res.status(500).json({
        msg: "Erro Interno do Servidor",
        "msg-code": 1,
    })
}
