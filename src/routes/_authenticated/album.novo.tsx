import { createFileRoute, redirect } from "@tanstack/react-router";
import { checkAdmin } from "@/lib/admin";
import { AlbumEditor } from "@/components/bodart/album-editor";
export const Route=createFileRoute("/_authenticated/album/novo")({beforeLoad:async()=>{if(!await checkAdmin())throw redirect({to:"/acesso-negado"});},head:()=>({meta:[{title:"Novo álbum | BODART"},{name:"description",content:"Cadastre uma nova cobertura esportiva."},{name:"robots",content:"noindex"},{property:"og:title",content:"Novo álbum BODART"},{property:"og:description",content:"Administração de álbuns."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),component:()=> <AlbumEditor/>});
