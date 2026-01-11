import { useConversation } from "@elevenlabs/react";
import { useState, useCallback } from "react";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

// Default agent ID - user should configure their own
const DEFAULT_AGENT_ID = "your-agent-id";

export function useVoiceConversation(agentId: string = DEFAULT_AGENT_ID) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [callStartTime, setCallStartTime] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addMessage = useCallback((text: string, isUser: boolean) => {
    if (!text.trim()) return;
    
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        text: text.trim(),
        isUser,
        timestamp: new Date(),
      },
    ]);
  }, []);

  const conversation = useConversation({
    onConnect: () => {
      console.log("Connected to ElevenLabs agent");
      setCallStartTime(new Date());
      setError(null);
    },
    onDisconnect: () => {
      console.log("Disconnected from ElevenLabs agent");
      setCallStartTime(null);
    },
    onMessage: (message) => {
      console.log("Message received:", message);
      
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const msgAny = message as any;
      
      // Handle user transcripts
      if (msgAny.type === "user_transcript") {
        const userText = msgAny.user_transcription_event?.user_transcript;
        if (userText) {
          addMessage(userText, true);
        }
      }
      
      // Handle agent responses
      if (msgAny.type === "agent_response") {
        const agentText = msgAny.agent_response_event?.agent_response;
        if (agentText) {
          addMessage(agentText, false);
        }
      }
    },
    onError: (error) => {
      console.error("Conversation error:", error);
      setError("Connection error. Please try again.");
      setIsConnecting(false);
    },
  });

  const startConversation = useCallback(async () => {
    setIsConnecting(true);
    setError(null);
    setMessages([]);

    try {
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });

      // Get token from edge function
      const response = await fetch(
        `https://nixdjrjcchmhkkluctdo.supabase.co/functions/v1/elevenlabs-conversation-token`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5peGRqcmpjY2htaGtrbHVjdGRvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgxMDAyNjYsImV4cCI6MjA4MzY3NjI2Nn0.22Hyyequ4XV_eDMS-hpi0QW9abyKVddd8AQtdvu3D2o",
            "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5peGRqcmpjY2htaGtrbHVjdGRvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgxMDAyNjYsImV4cCI6MjA4MzY3NjI2Nn0.22Hyyequ4XV_eDMS-hpi0QW9abyKVddd8AQtdvu3D2o",
          },
          body: JSON.stringify({ agentId }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to get conversation token");
      }

      const data = await response.json();

      if (!data?.token) {
        throw new Error("No token received from server");
      }

      // Start the conversation with WebRTC
      await conversation.startSession({
        conversationToken: data.token,
        connectionType: "webrtc",
      });
    } catch (err) {
      console.error("Failed to start conversation:", err);
      setError(err instanceof Error ? err.message : "Failed to start conversation");
    } finally {
      setIsConnecting(false);
    }
  }, [conversation, agentId]);

  const stopConversation = useCallback(async () => {
    await conversation.endSession();
    setCallStartTime(null);
  }, [conversation]);

  return {
    status: conversation.status,
    isSpeaking: conversation.isSpeaking,
    isConnecting,
    messages,
    callStartTime,
    error,
    startConversation,
    stopConversation,
  };
}
