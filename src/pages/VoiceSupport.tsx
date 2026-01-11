import { useRef, useEffect, useState } from "react";
import { Headphones, PhoneOff } from "lucide-react";
import { ChatBubble } from "@/components/voice/ChatBubble";
import { CallTimer } from "@/components/voice/CallTimer";
import { PushToTalkButton } from "@/components/voice/PushToTalkButton";
import { SpeakingIndicator } from "@/components/voice/SpeakingIndicator";
import { useVoiceConversation } from "@/hooks/useVoiceConversation";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function VoiceSupport() {
  // Toggle for continuous listening (default: false for push-to-talk)
  const [enableContinuousListening, setEnableContinuousListening] = useState(false);
  
  const {
    status,
    isSpeaking,
    isUserSpeaking,
    isAISpeaking,
    isConnecting,
    messages,
    callStartTime,
    error,
    startConversation,
    stopConversation,
    startSpeaking,
    stopSpeaking,
    interruptAgent,
    testMessage,
    addMessage,
  } = useVoiceConversation(undefined, enableContinuousListening);

  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isConnected = status === "connected";

  // Auto-scroll to bottom when new messages arrive or streaming updates
  useEffect(() => {
    // Use scrollIntoView for smooth scrolling to the bottom
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, messages.length, messages[messages.length - 1]?.text]);

  const handleToggleCall = () => {
    if (isConnected) {
      stopConversation();
    } else {
      startConversation();
    }
  };

  const handleQuickReplySelect = (reply: { id: string; text: string; icon?: string }) => {
    console.log("Quick reply selected:", reply);
    // Add the quick reply as a user message
    const replyText = reply.icon ? `${reply.icon} ${reply.text}` : reply.text;
    addMessage(replyText, true);
  };

  return (
    <div className="fixed inset-0 voice-gradient-bg flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-4 sm:px-6 pt-8 sm:pt-12 pb-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <Headphones className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-semibold text-base sm:text-lg">Support</h1>
            <CallTimer isActive={isConnected} startTime={callStartTime} />
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Continuous Listening Toggle - only show when not connected */}
          {!isConnected && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={enableContinuousListening}
                onChange={(e) => setEnableContinuousListening(e.target.checked)}
                className="w-4 h-4 rounded border-white/30 bg-white/10 checked:bg-green-500"
              />
              <span className="text-white/80 text-xs sm:text-sm whitespace-nowrap">
                Continuous
              </span>
            </label>
          )}
          
          {isConnected && (
            <SpeakingIndicator 
              isSpeaking={isUserSpeaking || isAISpeaking} 
              isAI={isAISpeaking} 
            />
          )}
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-hidden px-4 sm:px-6 min-w-0">
        <ScrollArea className="h-full w-full" ref={scrollRef}>
          <div className="py-4 space-y-2 w-full min-w-0">
            {!isConnected && messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-64 text-center px-4">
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
                isStreaming={message.isStreaming}
                images={message.images}
                quickReplies={message.quickReplies}
                onQuickReplySelect={handleQuickReplySelect}
              />
            ))}

            {isConnected && messages.length === 0 && (
              <div className="text-center py-8">
                <p className="text-white/70 text-sm">
                  Connected! Start speaking...
                </p>
              </div>
            )}
            
            {/* Invisible anchor for auto-scroll */}
            <div ref={messagesEndRef} />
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
      <footer className="flex flex-col items-center pb-8 sm:pb-12 pt-6 px-4 flex-shrink-0 gap-4">
        {/* Disconnect button - only show when connected */}
        {isConnected && (
          <button
            onClick={stopConversation}
            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-200 rounded-lg border border-red-400/30 transition-colors text-sm flex items-center gap-2"
          >
            <PhoneOff className="w-4 h-4" />
            End Call
          </button>
        )}
        
        {/* Test Messages button - only show when not connected */}
        {!isConnected && (
          <button
            onClick={testMessage}
            className="px-3 sm:px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 rounded-lg border border-blue-400/30 transition-colors text-sm"
          >
            Test Messages
          </button>
        )}
        
        {/* Main control: Connect or Push-to-Talk */}
        {!isConnected ? (
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={handleToggleCall}
              disabled={isConnecting}
              className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-600 disabled:bg-gray-500 shadow-lg transition-all duration-200 flex items-center justify-center text-white active:scale-95"
            >
              <Headphones className="w-7 h-7" />
            </button>
            <p className="text-white/80 text-xs font-medium">
              {isConnecting ? "Connecting..." : "Start Call"}
            </p>
          </div>
        ) : (
          <PushToTalkButton
            isConnected={isConnected}
            isUserSpeaking={isUserSpeaking}
            isAISpeaking={isAISpeaking}
            onPress={startSpeaking}
            onRelease={stopSpeaking}
            onInterruptAgent={interruptAgent}
          />
        )}
      </footer>
    </div>
  );
}
