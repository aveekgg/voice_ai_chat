import { useRef, useEffect } from "react";
import { Headphones } from "lucide-react";
import { ChatBubble } from "@/components/voice/ChatBubble";
import { CallTimer } from "@/components/voice/CallTimer";
import { CallButton } from "@/components/voice/CallButton";
import { SpeakingIndicator } from "@/components/voice/SpeakingIndicator";
import { useVoiceConversation } from "@/hooks/useVoiceConversation";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function VoiceSupport() {
  const {
    status,
    isSpeaking,
    isConnecting,
    messages,
    callStartTime,
    error,
    startConversation,
    stopConversation,
  } = useVoiceConversation();

  const scrollRef = useRef<HTMLDivElement>(null);
  const isConnected = status === "connected";

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleToggleCall = () => {
    if (isConnected) {
      stopConversation();
    } else {
      startConversation();
    }
  };

  return (
    <div className="fixed inset-0 voice-gradient-bg flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 pt-12 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <Headphones className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-semibold text-lg">Support</h1>
            <CallTimer isActive={isConnected} startTime={callStartTime} />
          </div>
        </div>
        
        {isConnected && (
          <SpeakingIndicator isSpeaking={isSpeaking} isAI={isSpeaking} />
        )}
      </header>

      {/* Chat Area */}
      <div className="flex-1 px-4 overflow-hidden">
        <ScrollArea className="h-full" ref={scrollRef}>
          <div className="py-4 space-y-2">
            {!isConnected && messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center mb-4">
                  <Headphones className="w-10 h-10 text-white/70" />
                </div>
                <h2 className="text-white/90 text-xl font-medium mb-2">
                  AI Voice Support
                </h2>
                <p className="text-white/60 text-sm max-w-xs">
                  Tap the button below to start a voice conversation with our AI assistant
                </p>
              </div>
            )}

            {messages.map((message) => (
              <ChatBubble
                key={message.id}
                message={message.text}
                isUser={message.isUser}
                timestamp={message.timestamp}
              />
            ))}

            {isConnected && messages.length === 0 && (
              <div className="text-center py-8">
                <p className="text-white/70 text-sm">
                  Connected! Start speaking...
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mx-4 mb-2 px-4 py-2 bg-red-500/20 border border-red-400/30 rounded-lg">
          <p className="text-red-200 text-sm text-center">{error}</p>
        </div>
      )}

      {/* Call Controls */}
      <footer className="flex flex-col items-center pb-12 pt-6">
        <CallButton
          isActive={isConnected}
          isConnecting={isConnecting}
          onToggle={handleToggleCall}
        />
        <p className="text-white/60 text-sm mt-4">
          {isConnecting
            ? "Connecting..."
            : isConnected
            ? "Tap to end call"
            : "Tap to start"}
        </p>
      </footer>
    </div>
  );
}
