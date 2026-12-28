import type { ComponentType, ReactNode } from "react";

import { SiWikipedia } from "@icons-pack/react-simple-icons";
import { Trans } from "@lingui/react/macro";
import { BatteryFull, MessagesSquare, Route, Star, Trophy } from "lucide-react";

import { Link } from "~/components/link";
import { loadLocale } from "~/lib/locale";

import { Footer } from "./footer";

export default async function Home() {
  await loadLocale();

  return (
    <>
      <section className="bg-base-200">
        <div className="mx-auto max-w-screen-xl px-4 py-12">
          <h1 className="text-3xl font-medium">
            <Trans>Portale di allenamento delle Olimpiadi Italiane di Informatica</Trans>
          </h1>
          <p className="mt-4 text-xl font-light">
            <Trans>
              Benvenuto nella piattaforma ufficiale di allenamento per le OII! Qui avrai accesso a
              numerosi problemi ai quali potrai inviare delle soluzioni scritte in un linguaggio di
              programmazione a tua scelta.
            </Trans>
          </p>
        </div>
      </section>
      <main className="mx-auto grid max-w-screen-xl grid-cols-1 gap-x-8 gap-y-12 px-4 py-12 md:grid-cols-3">
        <HomeCard
          icon={Route}
          title={<Trans>Impara gradualmente</Trans>}
          action={
            <CardButton href="/algobadge">
              <Trans>Algobadge »</Trans>
            </CardButton>
          }>
          <Trans>
            Con algobadge ti guideremo attraverso una selezione accurata di task da risolvere,
            ordinati per difficoltà crescente, che ti permetteranno di esplorare nuove tecniche
            algoritmiche in modo graduale ed efficace.
          </Trans>
        </HomeCard>
        <HomeCard
          icon={Star}
          title={<Trans>Mettiti alla prova</Trans>}
          action={
            <CardButton href="/tasks/terry/1">
              <Trans>Problemi delle territoriali »</Trans>
            </CardButton>
          }>
          <Trans>
            Sfidati a risolvere i problemi che sono stati dati alle selezioni territoriali delle
            Olimpiadi Italiane di Informatica. Questo è un ottimo modo per testare le tue
            conoscenze!
          </Trans>
        </HomeCard>
        <HomeCard
          icon={BatteryFull}
          title={<Trans>Risolvi tutti i problemi</Trans>}
          action={
            <CardButton href="/tasks/1">
              <Trans>Archivio dei problemi »</Trans>
            </CardButton>
          }>
          <Trans>
            La vasta scelta di problemi presenti nel sito ti permette di partire da quelli più
            facili fino ad arrivare a quelli più difficili: in questo modo migliorerai sempre più le
            tue abilità di programmazione e la tua capacità di analizzare ed affrontare problemi
            computazionali!
          </Trans>
        </HomeCard>
        <HomeCard
          icon={MessagesSquare}
          title={<Trans>Entra nella community</Trans>}
          action={
            <CardButton href="https://forum.olinfo.it">
              <Trans>Visita il forum »</Trans>
            </CardButton>
          }>
          <Trans>
            Presentati agli altri aspiranti olimpici nel forum della piattaforma, discuti dei
            problemi, risolvi tutti i tuoi dubbi su: costrutti di base del tuo linguaggio di
            programmazione, algoritmi e strutture dati di libreria, tecniche algoritmiche, e tanto
            altro!
          </Trans>
        </HomeCard>
        <HomeCard
          icon={SiWikipedia}
          title={<Trans>Leggi la wiki</Trans>}
          action={
            <CardButton href="https://wiki.olinfo.it">
              <Trans>Leggi la wiki »</Trans>
            </CardButton>
          }>
          <Trans>
            Nella wiki ufficiale troverai spiegazioni dettagliate e soluzioni di problemi passati,
            oltre che a tutorial approfonditi su tecniche algoritmiche avanzate.
          </Trans>
        </HomeCard>
        <HomeCard
          icon={Trophy}
          title={<Trans>Accedi alle statistiche</Trans>}
          action={
            <CardButton href="/ranking/1">
              <Trans>Accedi alle statistiche »</Trans>
            </CardButton>
          }>
          <Trans>
            Nel portale delle statistiche troverai informazioni sulle edizioni passate, tra cui come
            gli studenti che hanno partecipato prima di te si sono classificati, e quali di loro
            hanno gareggiato a livello internazionale.
          </Trans>
        </HomeCard>
      </main>
      <Footer />
    </>
  );
}

type HomeCardProps = {
  icon: ComponentType<{ size?: number }>;
  title: ReactNode;
  children: ReactNode;
  action: ReactNode;
};

function HomeCard({ icon: Icon, title, children, action }: HomeCardProps) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="flex items-center gap-3 text-3xl font-medium">
        <Icon size={30} />
        {title}
      </h2>
      <p>{children}</p>
      {action}
    </div>
  );
}

function CardButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className="btn btn-info self-start" href={href}>
      {children}
    </Link>
  );
}
