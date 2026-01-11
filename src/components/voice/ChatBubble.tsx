import { cn } from "@/lib/utils";
import { ImageCarousel } from "./ImageCarousel";
import { QuickReplies } from "./QuickReplies";

interface ChatBubbleProps {
  message: string;
  isUser: boolean;
  timestamp?: Date;
  isStreaming?: boolean;
  images?: Array<{ url: string; title: string; description?: string }>;
  quickReplies?: Array<{ id: string; text: string; icon?: string }>;
  onQuickReplySelect?: (reply: { id: string; text: string; icon?: string }) => void;
}

export function ChatBubble({ 
  message, 
  isUser, 
  timestamp, 
  isStreaming,
  images,
  quickReplies,
  onQuickReplySelect
}: ChatBubbleProps) {
  console.log("🎨 Rendering bubble:", { isUser, message: message.substring(0, 30), hasImages: !!images, hasQuickReplies: !!quickReplies });
  
  return (
    <div
      className={cn(
        "flex w-full mb-3 min-w-0",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={cn(
          "max-w-[85%] min-w-0",
          isUser ? "" : "space-y-2"
        )}
      >
        <div
          className={cn(
            "px-3 sm:px-4 py-2.5 sm:py-3 rounded-2xl shadow-lg",
            isUser
              ? "bg-black text-white rounded-br-md border-2 border-white/30"
              : "bg-white text-black rounded-bl-md border border-gray-200"
          )}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words overflow-wrap-anywhere">
            {message}
            {isStreaming && (
              <span className="inline-block w-2 h-4 bg-current opacity-70 animate-pulse ml-1" />
            )}
          </p>
          {timestamp && (
            <p className={cn(
              "text-xs mt-1 opacity-70",
              isUser ? "text-white/70" : "text-black/50"
            )}>
              {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              {isStreaming && " • typing..."}
            </p>
          )}
        </div>

        {/* Image Carousel - only for AI messages */}
        {!isUser && images && images.length > 0 && (
          <ImageCarousel images={images} />
        )}

        {/* Quick Replies - only for AI messages */}
        {!isUser && quickReplies && quickReplies.length > 0 && !isStreaming && (
          <QuickReplies replies={quickReplies} onSelect={onQuickReplySelect} />
        )}
      </div>
    </div>
  );
}
