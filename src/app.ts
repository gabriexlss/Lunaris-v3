import cookieParser from "cookie-parser"
import cors from "cors"
import express from "express"
import { env } from "./config/env.js"
import rotas from "./mainRoutes.js"
import { middlewareGlobalError } from "./middlewares/error/global.middleware.js"
import { middlewareRotaNotFound } from "./middlewares/error/rotaNotFound.middleware.js"

interface imagem {
    arquivo: Buffer
    tipo: string
}

// definindo tipos globais do express
declare global {
    namespace Express {
        interface Request {
            usuario: string
            dispositivo: string
            imagem: imagem
            imagens: imagem[]
        }
    }
}

// definindo o app
const app = express()

// configurando o cors.
app.set("trust proxy", 1)

app.use(
    cors({
        origin: env.CORS,
        methods: ["GET", "POST", "PATCH", "DELETE"],
        credentials: true,
    })
)

// permitindo que o servidor leia JSON
app.use(express.json())

// permitindo que o servidor leia cookies
app.use(cookieParser())

// deixando as rotas expostas
app.use("/", rotas)

// caso o usuario digite uma rota que não existe
app.use(middlewareRotaNotFound)

// caso aconteça um erro não tratado (todo erro 500)
app.use(middlewareGlobalError)

export default app
