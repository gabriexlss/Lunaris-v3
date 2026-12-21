import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3"
import { env } from "../config/env.js"
import { r2 } from "../config/r2.js"

interface adicionarProps {
    caminho: string
    arquivo: Buffer
    tipo: string
}
interface deletarProps {
    caminho: string
}

const criarURL = (baseUrl: string, caminho: string) => `${baseUrl.replace(/\/+$/, "")}/${caminho.replace(/^\/+/, "")}`

// service pra mandar e excluir coisa do r2
export const serviceStorage = {
    adicionar: async ({ caminho, arquivo, tipo }: adicionarProps) => {
        // constroi o objeto necessario que o r2 pede
        const ObjectCommand = new PutObjectCommand({
            Bucket: env.R2_BUCKET,
            Key: caminho.replace(/^\/+/, ""),
            Body: arquivo,
            ContentType: tipo,
        })

        // envia pro r2
        await r2.send(ObjectCommand)

        // devolve a URL já pronta
        return criarURL(env.R2_PUBLIC_URL, caminho)
    },
    deletar: async ({ caminho }: deletarProps) => {
        // tenta automaticamente achar e substituir se for enviado com o PUBLIC_URL
        const baseUrl = env.R2_PUBLIC_URL.replace(/\/+$/, "")
        const caminhoTratado = (
            caminho.startsWith(`${baseUrl}/`) ? caminho.slice(baseUrl.length + 1) : caminho
        ).replace(/^\/+/, "")

        const DeleteCommand = new DeleteObjectCommand({
            Bucket: env.R2_BUCKET,
            Key: caminhoTratado,
        })

        await r2.send(DeleteCommand)

        return
    },
}
