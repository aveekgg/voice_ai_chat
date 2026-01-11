import { Mic, MicOff, Square } from "lucide-react";
import { cn } from "@/lib/utils";

interface PushToTalkButtonProps {
  isConnected: boolean;
  isUserSpeaking: boolean;
  isAISpeaking: boolean;
  onPress: () => void;
  onRelease: () => void;
  onInterruptAgent: () => void;
}

export function PushToTalkButton({
  isConnected,
  isUserSpeaking,
  isAISpeaking,
  onPress,
  onRelease,
  onInterruptAgent,
}: PushToTalkButtonProps) {
  
  const handleClick = () => {
    if (!isConnected) return;
    
    if (isAISpeaking) {
      // Interrupt the agent
      onInterruptAgent();
    } else if (isUserSpeaking) {
      // Release to stop speaking
      onRelease();
    } else {
      // Press to start speaking
      onPress();
    }
  };

  // Determine button state
  const getButtonState = () => {
    if (!isConnected) {
      return {
        icon: <MicOff className="w-6 h-6" />,
        text: "Not connected",
        bgColor: "bg-gray-500",
        disabled: true,
      };
    }
    
    if (isAISpeaking) {
      return {
        icon: <Square className="w-5 h-5" />,
        text: "Stop Agent",
        bgColor: "bg-red-500 hover:bg-red-600",
        disabled: false,
      };
    }
    
    if (isUserSpeaking) {
      return {
        icon: <MicOff className="w-6 h-6" />,
        text: "Release to finish",
        bgColor: "bg-blue-500 hover:bg-blue-600 animate-pulse",
        disabled: false,
      };
    }
    
    return {
      icon: <Mic className="w-6 h-6" />,
      text: "Press to speak",
      bgColor: "bg-green-500 hover:bg-green-600",
      disabled: false,
    };
  };

  const state = getButtonState();

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={handleClick}
        disabled={state.disabled}
        className={cn(
          "relative w-16 h-16 rounded-full shadow-lg transition-all duration-200",
          "flex items-center justify-center text-white",
          "active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed",
          state.bgColor
        )}
        aria-label={state.text}
      >
        {state.icon}
        
        {/* Pulse ring effect when user is speaking */}
        {isUserSpeaking && (
          <span className="absolute inset-0 rounded-full bg-blue-400 opacity-30 animate-ping" />
        )}
        
        {/* Pulse ring effect when AI is speaking */}
        {isAISpeaking && (
          <span className="absolute inset-0 rounded-full bg-red-400 opacity-30 animate-ping" />
        )}
      </button>
      
      <p className="text-white/80 text-xs font-medium text-center">
        {state.text}
      </p>
    </div>
  );
}
