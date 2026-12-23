import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route=createFileRoute("/fotografo")({beforeLoad:()=>{throw redirect({to:"/"});}});
