import { ArrowLeft, ArrowRight, Aperture, Focus, Timer } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { useBodart } from "@/components/bodart/bodart-provider";

export const Route = createFileRoute("/fotografo")({
  head: () => ({
    meta: [
      { title: "Rafael Bodart — Fotógrafo esportivo | BODART" },
      { name: "description", content: "Conheça a história, o olhar e o processo de trabalho do fotógrafo esportivo Rafael Bodart." },
      { property: "og:title", content: "Rafael Bodart — Fotógrafo esportivo" },
      { property: "og:description", content: "Precisão técnica e olhar humano para contar histórias dentro e fora de campo." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PhotographerPage,
});

function PhotographerPage() {
  const { games } = useBodart();
  const featuredGame = games[0];

  return (
    <>
      <section className="pt-[72px]">
        <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Voltar ao início
          </Link>
          <div className="grid items-stretch gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
            <div className="relative min-h-[560px] overflow-hidden bg-muted lg:min-h-[740px]">
              <img src="/images/rafael-bodart.jpg" alt="Rafael Bodart com sua câmera à beira do campo" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
              <span className="absolute bottom-5 left-5 bg-background/80 px-3 py-2 text-[0.6rem] uppercase tracking-[0.17em] backdrop-blur-md">Retrato editorial · 2026</span>
            </div>
            <div className="flex flex-col justify-center py-4 lg:py-14">
              <p className="eyebrow mb-5 text-muted-foreground">O fotógrafo</p>
              <h1 className="display-type text-7xl leading-[0.82] sm:text-8xl lg:text-[7.5rem]">Rafael<br /><span className="text-muted-foreground">Bodart.</span></h1>
              <p className="mt-8 max-w-xl text-lg leading-8 text-foreground">Eu não fotografo apenas o que acontece. Fotografo o que fica.</p>
              <p className="mt-6 max-w-xl text-sm leading-8 text-muted-foreground">
                Minha relação com o futebol começou nas arquibancadas e ganhou outro sentido à beira do campo. Desde 2018, acompanho competições profissionais, femininas e de base buscando o instante em que técnica e emoção se encontram.
              </p>
              <p className="mt-4 max-w-xl text-sm leading-8 text-muted-foreground">
                Cada cobertura é construída com discrição, preparo e leitura de jogo. O resultado é um acervo que valoriza atletas, equipes e as pessoas que fazem o esporte acontecer.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                {featuredGame ? (
                  <Link to="/galerias/$gameId" params={{ gameId: featuredGame.id }} className="inline-flex h-12 items-center gap-3 bg-primary px-6 text-xs font-bold uppercase tracking-[0.12em] text-primary-foreground">
                    Explorar meu trabalho <ArrowRight className="size-4" />
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y bg-card">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 px-5 sm:px-8 lg:grid-cols-4 lg:px-12">
          {[
            ["08+", "anos de experiência"],
            ["420", "jogos fotografados"],
            ["86 mil", "imagens entregues"],
            ["32", "competições cobertas"],
          ].map(([value, label], index) => (
            <div key={label} className={`py-10 lg:py-14 ${index > 0 ? "lg:border-l lg:pl-10" : ""}`}>
              <strong className="display-type block text-5xl sm:text-6xl">{value}</strong>
              <span className="mt-2 block text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="py-24 lg:py-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-[0.65fr_1.35fr]">
            <div>
              <p className="eyebrow mb-4 text-muted-foreground">Meu processo</p>
              <h2 className="display-type text-6xl leading-[0.9] sm:text-7xl">Antes do clique,<br /><span className="text-muted-foreground">existe um jogo.</span></h2>
            </div>
            <div className="grid gap-px bg-border sm:grid-cols-3">
              {[
                { icon: Focus, number: "01", title: "Leitura", text: "Entendo as equipes, os atletas e os momentos que podem definir a narrativa da partida." },
                { icon: Timer, number: "02", title: "Instinto", text: "Antecipo o movimento sem interferir nele, unindo velocidade, enquadramento e sensibilidade." },
                { icon: Aperture, number: "03", title: "Curadoria", text: "Seleciono e trato cada fotografia para construir uma cobertura consistente, verdadeira e atemporal." },
              ].map((item) => (
                <article key={item.title} className="bg-background p-6 lg:p-8">
                  <div className="flex items-center justify-between text-muted-foreground"><item.icon className="size-6" strokeWidth={1.4} /><span className="display-type text-xl">{item.number}</span></div>
                  <h3 className="display-type mt-16 text-4xl">{item.title}</h3>
                  <p className="mt-4 text-sm leading-7 text-muted-foreground">{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="relative min-h-[520px] overflow-hidden">
        <img src="/images/gallery-stadium.jpg" alt="Estádio iluminado antes de uma partida" loading="lazy" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-background/65" />
        <div className="relative mx-auto flex min-h-[520px] max-w-[1440px] flex-col items-start justify-center px-5 py-20 sm:px-8 lg:px-12">
          <p className="eyebrow mb-5">O próximo jogo começa aqui</p>
          <h2 className="display-type max-w-3xl text-6xl leading-[0.9] sm:text-8xl">Encontre a sua<br />história em campo.</h2>
          {featuredGame ? (
            <Link to="/galerias/$gameId" params={{ gameId: featuredGame.id }} className="mt-8 inline-flex h-12 items-center gap-3 bg-primary px-6 text-xs font-bold uppercase tracking-[0.12em] text-primary-foreground">
              Ver galerias de jogos <ArrowRight className="size-4" />
            </Link>
          ) : null}
        </div>
      </section>
    </>
  );
}
