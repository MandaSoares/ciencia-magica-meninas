import { useState } from "react";
import { cn } from "@/lib/utils";

const initials = (name: string) =>
  name.split(/\s+/).filter((p) => /^[\p{L}]/u.test(p) && p.length > 2).slice(0, 2).map((p) => p[0].toUpperCase()).join("") || name[0]?.toUpperCase() || "?";

/** Foto da profissional quando houver; senão, avatar com iniciais (sem imagens genéricas que sugiram ser ela). */
export const WomanAvatar = ({ name, src, gradient, className, imgClassName }: { name: string; src?: string | null; gradient: string; className?: string; imgClassName?: string }) => {
  const [failed, setFailed] = useState(false);
  const ok = !!src && !failed && /^https:\/\//.test(src);
  return (
    <div className={cn("relative overflow-hidden bg-gradient-to-br", gradient, className)}>
      {ok ? (
        <img src={src!} alt={name} loading="lazy" onError={() => setFailed(true)} className={cn("h-full w-full object-cover object-top", imgClassName)} />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-white">
          <span className="select-none text-5xl font-black tracking-tight drop-shadow sm:text-6xl">{initials(name)}</span>
        </div>
      )}
    </div>
  );
};
