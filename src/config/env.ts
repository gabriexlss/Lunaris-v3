import "dotenv/config"
import { z } from "zod"

// schema do .env
const envSchema = z.object({
    DATABASE_URL: z.string("URL do Banco de Dados deve ser uma String.").min(5, "URL Curta demais para ser válida."),
    NODE_ENV: z.enum(["development", "production", "test"]),
    PORT: z.coerce
        .number("Porta do ENV deve ser um número")
        .int("Porta do ENV deve ser um número inteiro")
        .positive("Porta do ENV deve ser um número positivo"),
    CORS: z.preprocess(
        (val) => {
            if (typeof val === "string") {
                try {
                    return JSON.parse(val)
                } catch {
                    return val
                }
            }
            return val
        },
        z.array(
            z
                .string({ error: "Origem do CORS deve ser uma String." }) // Use invalid_type_error se estiver no Zod v3
                .trim()
                .min(1, "Origem do CORS não pode estar vazia."),
            { error: "Lista de Origens do CORS deve ser um Array." }
        )
    ),
    JWT_SECRET: z
        .string("Segredo JWT deve ser uma string")
        .min(32, "Um JWT minimamente seguro deve ter no minimo 32 digitos")
        .transform((secret) => new TextEncoder().encode(secret)),
    R2_ACCESS_KEY: z
        .string("Chave de Acesso do R2 deve ser uma string")
        .min(5, "Chave de Acesso do R2 não pode estar vazia"),
    R2_SECRET_ACCESS_KEY: z
        .string("Chave de Acesso Secreta do R2 deve ser uma string")
        .min(5, "Chave de Acesso secreta do R2 não pode estar vazia"),
    R2_ENDPOINT: z.string("Endpoint do R2 deve ser uma string").min(1, "Endpoint do R2 não pode estar vazio"),
    R2_BUCKET: z.string("Bucket do R2 deve ser uma string").min(1, "Bucket do R2 não pode estar vazio"),
    R2_PUBLIC_URL: z.string("URL Publica do R2 deve ser uma string").min(1, "URL Publica do R2 não pode estar vazio"),
})

const envCorrigida = envSchema.safeParse(process.env)

if (!envCorrigida.success) {
    console.error("ENV Inválido. \n", z.prettifyError(envCorrigida.error))
    process.exit(1)
}

export const env = envCorrigida.data
