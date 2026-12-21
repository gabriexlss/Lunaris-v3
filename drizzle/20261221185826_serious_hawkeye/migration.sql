CREATE TYPE "statusEnum" AS ENUM('andamento', 'completo', 'cancelado', 'hiato');--> statement-breakpoint
CREATE TYPE "tipoEnum" AS ENUM('manga', 'manhwa', 'manhua', 'webtoon', 'doujinshi');--> statement-breakpoint
CREATE TABLE "mangas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"titulo" varchar(50) NOT NULL,
	"titulosAlternativos" varchar(50)[],
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"capa" varchar(255) NOT NULL,
	"tipo" "tipoEnum" NOT NULL,
	"pais" varchar(10),
	"sinopse" text NOT NULL,
	"status" "statusEnum" NOT NULL,
	"data_lancamento" date NOT NULL,
	"data_finalizacao" date,
	"roteirista" varchar(50) NOT NULL,
	"artista" varchar(50) NOT NULL
);
