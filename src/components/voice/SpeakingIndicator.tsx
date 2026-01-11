import { cn } from "@/lib/utils";

interface SpeakingIndicatorProps {
  isSpeaking: boolean;
  isAI?: boolean;
}

export function SpeakingIndicator({ isSpeaking, isAI = false }: SpeakingIndicatorProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className={cn(
              "w-1 rounded-full transition-all duration-150",
              isSpeaking ? "bg-white" : "bg-white/40",
              isSpeaking && "animate-pulse"
            )}
            style={{
              height: isSpeaking ? `${12 + Math.random() * 8}px` : "8px",
              animationDelay: `${i * 100}ms`,
            }}
          />
        ))}
      </div>
      <span className="text-white/80 text-sm">
        {isSpeaking 
          ? (isAI ? "AI speaking..." : "You're speaking...") 
          : "Ready"
        }
      </span>
    </div>
  );
}
