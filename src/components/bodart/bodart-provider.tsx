import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import type { Championship, Game, Photo } from "@/data/bodart";
import { togglePhotoSelection } from "@/lib/selection";
import { cartOptions, type CartItem } from "@/lib/orders";
import { accountOptions } from "@/lib/account";
import { championshipOptions, publicAlbumsOptions } from "@/lib/albums";

type BodartContextValue = {
  championships: Championship[]; games: Game[]; loading:boolean; error:string|null;
  page:number; total:number; setPage:(page:number)=>void;
  cartItems: CartItem[];
  selectedPhotos: Photo[]; selectionOpen: boolean; setSelectionOpen: (open:boolean)=>void;
  togglePhoto:(photo:Photo)=>void; removePhoto:(photoId:string)=>void; clearSelection:()=>void;
};
const BodartContext=createContext<BodartContextValue|null>(null);
export function BodartProvider({children}:{children:ReactNode}){
  const search=useRouterState({select:state=>state.location.pathname === "/" ? state.location.search : {}});
  const navigate=useNavigate({from:"/"});
  const page=typeof search["page"] === "number" ? Math.max(0,Math.floor(search["page"])) : 0;
  const q=typeof search["q"] === "string" ? search["q"] : "";
  const championship=typeof search["championship"] === "string" ? search["championship"] : "";
  const setPage=(next:number)=>{void navigate({to:"/",search:prev=>({...prev,page:next}),resetScroll:false});};
  const query=useQuery(publicAlbumsOptions(page,q,championship));
  const championshipQuery=useQuery(championshipOptions());
  const account=useQuery(accountOptions());
  const cart=useQuery({...cartOptions(),enabled:!!account.data});
  const [selected,setSelected]=useState<Record<string,Photo>>({});
  const [selectionOpen,setSelectionOpen]=useState(false);
  const value=useMemo<BodartContextValue>(()=>({
    cartItems:account.data ? cart.data ?? [] : [],
    games:query.data?.games ?? [],championships:championshipQuery.data ?? [],loading:query.isPending,error:query.error ? "Não foi possível carregar os álbuns. Atualize a página para tentar novamente." : null,
    page,total:query.data?.total ?? 0,setPage,
    selectedPhotos:Object.values(selected),selectionOpen,setSelectionOpen,
    togglePhoto:photo=>setSelected(current=>togglePhotoSelection(current,photo)),
    removePhoto:id=>setSelected(current=>{const next={...current};delete next[id];return next;}),
    clearSelection:()=>setSelected({}),
  }),[cart.data,account.data,query.data,query.isPending,query.error,championshipQuery.data,page,selected,selectionOpen]);
  return <BodartContext.Provider value={value}>{children}</BodartContext.Provider>;
}
export function useBodart(){const context=useContext(BodartContext);if(!context)throw new Error("useBodart deve ser usado dentro de BodartProvider");return context;}
