import { cn } from "@/lib/utils";

interface QuickReply {
  id: string;
  text: string;
  icon?: string;
}

interface QuickRepliesProps {
  replies: QuickReply[];
  onSelect?: (reply: QuickReply) => void;
}

export function QuickReplies({ replies, onSelect }: QuickRepliesProps) {
  if (!replies || replies.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {replies.map((reply) => (
        <button
          key={reply.id}
          onClick={() => {
            console.log("Quick reply selected:", reply);
            onSelect?.(reply);
          }}
          className={cn(
            "px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium",
            "bg-white/90 hover:bg-white text-foreground",
            "border border-gray-200 hover:border-gray-300",
            "transition-all duration-200 hover:scale-105 active:scale-95",
            "shadow-sm hover:shadow-md",
            "whitespace-nowrap"
          )}
        >
          {reply.icon && <span className="mr-1.5 text-base">{reply.icon}</span>}
          {reply.text}
        </button>
      ))}
    </div>
  );
}
