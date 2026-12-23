import { Camera, ImagePlus, Plus, Trophy, Upload } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { useBodart } from "@/components/bodart/bodart-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const inputClass = "h-11 rounded-none bg-background";

export function ChampionshipDialog() {
  const { addChampionship } = useBodart();
  const [open, setOpen] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    addChampionship({
      name: String(data.get("name") ?? ""),
      category: String(data.get("category") ?? ""),
      season: String(data.get("season") ?? ""),
      location: String(data.get("location") ?? ""),
    });
    form.reset();
    setOpen(false);
    toast.success("Campeonato cadastrado", { description: "Ele já aparece na página inicial nesta sessão." });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="outline" className="h-11 rounded-none bg-transparent"><Trophy /> Novo campeonato</Button></DialogTrigger>
      <DialogContent className="border-input bg-background sm:rounded-none">
        <DialogHeader>
          <DialogTitle className="display-type text-3xl">Novo campeonato</DialogTitle>
          <DialogDescription>Cadastre os dados da competição. As alterações valem apenas nesta demonstração.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="mt-3 space-y-4">
          <div className="space-y-2"><Label htmlFor="championship-name">Nome do campeonato</Label><Input id="championship-name" name="name" required placeholder="Ex.: Copa Regional" className={inputClass} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="championship-category">Categoria</Label><Input id="championship-category" name="category" required placeholder="Futebol profissional" className={inputClass} /></div>
            <div className="space-y-2"><Label htmlFor="championship-season">Temporada</Label><Input id="championship-season" name="season" required defaultValue="Temporada 2026" className={inputClass} /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="championship-location">Local</Label><Input id="championship-location" name="location" required placeholder="Cidade, UF" className={inputClass} /></div>
          <Button type="submit" className="h-11 w-full rounded-none"><Plus /> Cadastrar campeonato</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function GameDialog() {
  const { championships, addGame } = useBodart();
  const [open, setOpen] = useState(false);
  const [championshipId, setChampionshipId] = useState(championships[0]?.id ?? "");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const selectedChampionship = championshipId || championships[0]?.id;
    if (!selectedChampionship) {
      toast.error("Cadastre um campeonato antes de criar o jogo.");
      return;
    }
    addGame({
      championshipId: selectedChampionship,
      home: String(data.get("home") ?? ""),
      away: String(data.get("away") ?? ""),
      date: String(data.get("date") ?? ""),
      venue: String(data.get("venue") ?? ""),
      round: String(data.get("round") ?? "Rodada especial"),
    });
    form.reset();
    setOpen(false);
    toast.success("Jogo cadastrado", { description: "A nova galeria está pronta para receber fotografias." });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="outline" className="h-11 rounded-none bg-transparent"><Camera /> Novo jogo</Button></DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-input bg-background sm:rounded-none">
        <DialogHeader>
          <DialogTitle className="display-type text-3xl">Novo jogo</DialogTitle>
          <DialogDescription>Crie uma partida e sua galeria individual.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="mt-3 space-y-4">
          <div className="space-y-2">
            <Label>Campeonato</Label>
            <Select value={championshipId || (championships[0]?.id ?? "")} onValueChange={setChampionshipId}>
              <SelectTrigger className={inputClass}><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>{championships.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="game-home">Equipe da casa</Label><Input id="game-home" name="home" required placeholder="Ex.: Atlético Central" className={inputClass} /></div>
            <div className="space-y-2"><Label htmlFor="game-away">Equipe visitante</Label><Input id="game-away" name="away" required placeholder="Ex.: União FC" className={inputClass} /></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="game-date">Data</Label><Input id="game-date" name="date" type="date" required defaultValue="2026-12-23" className={inputClass} /></div>
            <div className="space-y-2"><Label htmlFor="game-round">Rodada</Label><Input id="game-round" name="round" placeholder="Ex.: 9ª rodada" className={inputClass} /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="game-venue">Local da partida</Label><Input id="game-venue" name="venue" required placeholder="Nome do estádio" className={inputClass} /></div>
          <Button type="submit" className="h-11 w-full rounded-none"><Plus /> Criar jogo e galeria</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function PhotoDialog() {
  const { games, addPhotos } = useBodart();
  const [open, setOpen] = useState(false);
  const [gameId, setGameId] = useState(games[0]?.id ?? "");
  const [files, setFiles] = useState<File[]>([]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selectedGame = gameId || games[0]?.id;
    if (!selectedGame || files.length === 0) {
      toast.error("Escolha um jogo e pelo menos uma fotografia.");
      return;
    }
    addPhotos(selectedGame, files);
    setFiles([]);
    setOpen(false);
    toast.success(`${files.length} ${files.length === 1 ? "fotografia adicionada" : "fotografias adicionadas"}`, { description: "As imagens já estão disponíveis na galeria do jogo." });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button className="h-11 rounded-none"><ImagePlus /> Adicionar fotos</Button></DialogTrigger>
      <DialogContent className="border-input bg-background sm:rounded-none">
        <DialogHeader>
          <DialogTitle className="display-type text-3xl">Adicionar fotografias</DialogTitle>
          <DialogDescription>Envie imagens do seu dispositivo para uma galeria. Elas ficam disponíveis apenas nesta sessão.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="mt-3 space-y-5">
          <div className="space-y-2">
            <Label>Jogo</Label>
            <Select value={gameId || (games[0]?.id ?? "")} onValueChange={setGameId}>
              <SelectTrigger className={inputClass}><SelectValue placeholder="Selecione o jogo" /></SelectTrigger>
              <SelectContent>{games.map((game) => <SelectItem key={game.id} value={game.id}>{game.home} x {game.away}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <Label htmlFor="photo-upload" className="flex min-h-40 cursor-pointer flex-col items-center justify-center border border-dashed bg-secondary/30 p-6 text-center transition-colors hover:bg-secondary/60">
            <Upload className="mb-3 size-7 text-muted-foreground" />
            <span className="text-sm font-semibold">{files.length > 0 ? `${files.length} arquivos escolhidos` : "Escolher fotografias"}</span>
            <span className="mt-2 text-xs font-normal text-muted-foreground">JPG, PNG ou WEBP · seleção múltipla</span>
          </Label>
          <Input id="photo-upload" type="file" accept="image/jpeg,image/png,image/webp" multiple required className="sr-only" onChange={(event) => setFiles(Array.from(event.target.files ?? []))} />
          {files.length > 0 ? <p className="max-h-20 overflow-y-auto text-xs leading-6 text-muted-foreground">{files.map((file) => file.name).join(" · ")}</p> : null}
          <Button type="submit" className="h-11 w-full rounded-none"><ImagePlus /> Adicionar à galeria</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
