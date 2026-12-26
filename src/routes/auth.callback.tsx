import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
export const Route=createFileRoute("/auth/callback")({component:Callback});
function Callback(){const navigate=useNavigate();const [error,setError]=useState(false);useEffect(()=>{let active=true;void supabase.auth.getSession().then(({data})=>{if(!active)return;if(data.session)void navigate({to:"/compras",replace:true});else setError(true);});return()=>{active=false;};},[navigate]);return <p role="status" className="px-5 pt-32">{error ? "Não foi possível concluir a entrada. Volte à página de login e tente novamente." : "Concluindo sua entrada..."}</p>;}
