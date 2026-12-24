"use client";

import { useState, type KeyboardEvent } from "react";
import { Star } from "lucide-react";

type Props = {
  value: number; // 0 (sem nota) a 5, em passos de 0,5
  onChange?: (value: number) => void; // sem onChange = somente leitura
  size?: number;
};

const STEPS: Record<string, number> = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 };

export function HalfStarRating({ value, onChange, size = 24 }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value;
  const label = value ? `${value.toLocaleString("pt-BR")} de 5 estrelas` : "Sem nota";

  function handleKeyDown(event: KeyboardEvent) {
    const step = STEPS[event.key];
    if (!step || !onChange) return;
    event.preventDefault();
    onChange(Math.min(5, Math.max(0, value + step)));
  }

  const a11y = onChange
    ? {
        role: "slider", tabIndex: 0, "aria-label": "Sua nota", "aria-valuemin": 0, "aria-valuemax": 5,
        "aria-valuenow": value, "aria-valuetext": label, onKeyDown: handleKeyDown,
      }
    : { role: "img", "aria-label": label };

  return (
    <div {...a11y} className="inline-flex" onMouseLeave={() => setHover(null)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className="relative block" style={{ width: size, height: size }}>
          <Star size={size} fill="currentColor" className="absolute text-faint/40" />
          <span
            className="absolute inset-y-0 left-0 overflow-hidden"
            style={{ width: shown >= star ? "100%" : shown >= star - 0.5 ? "50%" : 0 }}
          >
            <Star size={size} fill="currentColor" className="text-green" />
          </span>
          {onChange &&
            [star - 0.5, star].map((half) => (
              <span
                key={half}
                aria-hidden
                className={`absolute inset-y-0 w-1/2 cursor-pointer ${half === star ? "right-0" : "left-0"}`}
                onMouseEnter={() => setHover(half)}
                onClick={() => {
                  setHover(null);
                  onChange(half === value ? 0 : half); // clicar na nota atual limpa
                }}
              />
            ))}
        </span>
      ))}
    </div>
  );
}
