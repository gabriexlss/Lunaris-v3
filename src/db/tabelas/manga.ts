import { date, pgEnum, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core"

export const tipoEnum = pgEnum("tipoEnum", ["manga", "manhwa", "manhua", "webtoon", "doujinshi"])
export const statusEnum = pgEnum("statusEnum", ["andamento", "completo", "cancelado", "hiato"])

export const mangasTable = pgTable("mangas", {
    id: uuid().primaryKey().defaultRandom(),
    titulo: varchar({ length: 50 }).notNull(),
    titulosAlternativos: varchar({ length: 50 }).array(),
    criado_em: timestamp("criado_em", { withTimezone: true }).defaultNow().notNull(),
    atualizado_em: timestamp("atualizado_em", { withTimezone: true })
        .defaultNow()
        .notNull()
        .$onUpdate(() => new Date()),
    capa: varchar({ length: 255 }).notNull(),
    tipo: tipoEnum().notNull(),
    pais: varchar({ length: 10 }),
    sinopse: text().notNull(),
    status: statusEnum().notNull(),
    inicio: date("data_lancamento", {
        mode: "string",
    }).notNull(),
    fim: date("data_finalizacao", {
        mode: "string",
    }),
    roteirista: varchar({ length: 50 }).notNull(),
    artista: varchar({ length: 50 }).notNull(),
})
