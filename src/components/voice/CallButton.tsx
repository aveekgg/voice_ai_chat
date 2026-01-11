import { Phone, PhoneOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface CallButtonProps {
  isActive: boolean;
  isConnecting: boolean;
  onToggle: () => void;
}

export function CallButton({ isActive, isConnecting, onToggle }: CallButtonProps) {
  return (
    <div className="relative">
      {/* Pulse rings for active call */}
      {isActive && (
        <>
          <div className="absolute inset-0 rounded-full bg-red-500 call-pulse" />
          <div className="absolute inset-0 rounded-full bg-red-500 call-pulse" style={{ animationDelay: '0.5s' }} />
        </>
      )}
      
      <button
        onClick={onToggle}
        disabled={isConnecting}
        className={cn(
          "relative z-10 w-16 h-16 rounded-full flex items-center justify-center",
          "transition-all duration-300 transform active:scale-95",
          "shadow-lg",
          isConnecting && "opacity-70 cursor-wait",
          isActive
            ? "bg-red-500 hover:bg-red-600"
            : "bg-green-500 hover:bg-green-600"
        )}
      >
        {isConnecting ? (
          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : isActive ? (
          <PhoneOff className="w-7 h-7 text-white" />
        ) : (
          <Phone className="w-7 h-7 text-white" />
        )}
      </button>
    </div>
  );
}
