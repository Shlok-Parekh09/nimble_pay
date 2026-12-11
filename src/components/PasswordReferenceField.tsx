import { Input } from "@/components/ui/input";
import { Eye } from "lucide-react";
import { type ComponentProps, useId, useState } from "react";

const tiles = { lock: 0, hidden: 1, match: 2, email: 3 } as const;

export function PasswordArtwork({ name }: { name: keyof typeof tiles }) {
  return <span aria-hidden="true" className="wallet-password-icon block size-11 shrink-0"
    style={{ backgroundPosition: tiles[name] * 100 / 3 + "% 0" }} />;
}

export function PasswordReferenceField({ type = "password", id, className, ...field }: ComponentProps<"input">) {
  const inputId = useId();
  const idValue = id || inputId;
  const [visible, setVisible] = useState(false);
  const password = type === "password";

  return <div className="relative">
    <span className="pointer-events-none absolute inset-y-0 left-2.5 z-10 grid place-items-center">
      <PasswordArtwork name={password ? "lock" : "email"} />
    </span>
    <Input {...field} id={idValue} type={password && visible ? "text" : type}
      className={"h-[3.65rem] rounded-xl border-[#d2d0d6] bg-card pl-16 text-[.9rem] font-normal shadow-none dark:border-border dark:bg-card " + (password ? "pr-13 " : "pr-3 ") + (className || "")} />
    {password && <button type="button" aria-pressed={visible} aria-label={visible ? "Hide password" : "Show password"} aria-controls={idValue}
      className="absolute inset-y-0 right-1 grid w-12 place-items-center rounded-r-xl text-[#687c8d] hover:text-foreground focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
      onClick={() => setVisible(value => !value)}>
      {visible ? <Eye className="size-[1.4rem]" aria-hidden="true" /> : <PasswordArtwork name="hidden" />}
    </button>}
  </div>;
}
