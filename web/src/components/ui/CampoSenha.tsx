// Campo de senha com o botão de olho dentro: mostra ou esconde o que foi digitado para a pessoa conferir antes de salvar.
"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Icone } from "@/components/ui/Icone";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export function CampoSenha({ className, ...props }: Props) {
  const [ver, setVer] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={ver ? "text" : "password"} className={`w-full pr-12 ${className ?? ""}`} />
      <button
        type="button"
        onClick={() => setVer((v) => !v)}
        aria-label={ver ? "Esconder a senha" : "Mostrar a senha"}
        aria-pressed={ver}
        title={ver ? "Esconder a senha" : "Mostrar a senha"}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-neutral-500 hover:text-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
      >
        <Icone nome={ver ? "olho-fechado" : "olho"} className="h-5 w-5" />
      </button>
    </div>
  );
}
