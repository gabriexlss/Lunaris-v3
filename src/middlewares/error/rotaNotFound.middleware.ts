import type { Request, Response } from "express"

export const middlewareRotaNotFound = (req: Request, res: Response) => {
    res.status(404).json({
        msg: `A Rota "${req.originalUrl}" não existe.`,
        "msg-code": 11,
    })
}
