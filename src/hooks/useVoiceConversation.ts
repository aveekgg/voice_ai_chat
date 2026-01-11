import { useConversation } from "@elevenlabs/react";
import { useState, useCallback } from "react";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  isStreaming?: boolean;
  images?: Array<{ url: string; title: string; description?: string }>;
  quickReplies?: Array<{ id: string; text: string; icon?: string }>;
}

// Default agent ID - user should configure their own
const DEFAULT_AGENT_ID = "agent_8401keppt9v5fq5tk6as5xfrq042";

export function useVoiceConversation(
  agentId: string = DEFAULT_AGENT_ID,
  enableContinuousListening: boolean = false
) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [callStartTime, setCallStartTime] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  
  // Control microphone muting - start with mic muted if not in continuous mode
  const [micMuted, setMicMuted] = useState(!enableContinuousListening);

  const addMessage = useCallback((text: string, isUser: boolean) => {
    if (!text.trim()) return;
    
    const newMessage = {
      id: `${Date.now()}-${Math.random()}`,
      text: text.trim(),
      isUser,
      timestamp: new Date(),
    };
    
    console.log("➕ Adding message:", { isUser, text: text.substring(0, 50), id: newMessage.id });
    
    setMessages((prev) => {
      console.log("📝 Messages before:", prev.length, "after:", prev.length + 1);
      return [...prev, newMessage];
    });
  }, []);

  const startStreamingMessage = useCallback((isUser: boolean) => {
    const messageId = `${Date.now()}-${Math.random()}`;
    
    // Count current AI messages to force carousel on 3rd response
    const aiMessageCount = messages.filter(m => !m.isUser).length;
    const isThirdAIMessage = aiMessageCount === 2; // 0-indexed, so 2 = 3rd message
    
    // Force carousel on 3rd AI message, otherwise random (30% chance for images, 40% chance for quick replies)
    const shouldAddImages = !isUser && (isThirdAIMessage || Math.random() < 0.3);
    const shouldAddQuickReplies = !isUser && !isThirdAIMessage && Math.random() < 0.4;
    
    const sampleImages = [
      [
        { url: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158", title: "Tech Support", description: "Our support team is here to help" },
        { url: "https://images.unsplash.com/photo-1531297484001-80022131f5a1", title: "24/7 Available", description: "We're always here for you" },
        { url: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf", title: "Expert Assistance", description: "Professional support staff" }
      ],
      [
        { url: "https://images.unsplash.com/photo-1556761175-b413da4baf72", title: "Product Guide", description: "Step-by-step instructions" },
        { url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f", title: "Analytics", description: "Track your progress" }
      ],
      [
        { url: "https://images.unsplash.com/photo-1551434678-e076c223a692", title: "Team Collaboration", description: "Work together seamlessly" },
        { url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c", title: "Meeting Rooms", description: "Book your space" }
      ]
    ];

    const quickReplyOptions = [
      [
        { id: "1", text: "Yes, please", icon: "✅" },
        { id: "2", text: "Tell me more", icon: "ℹ️" },
        { id: "3", text: "No thanks", icon: "❌" }
      ],
      [
        { id: "1", text: "Get started", icon: "🚀" },
        { id: "2", text: "Contact support", icon: "📞" },
        { id: "3", text: "Learn more", icon: "📚" }
      ],
      [
        { id: "1", text: "View pricing", icon: "💰" },
        { id: "2", text: "See features", icon: "⭐" },
        { id: "3", text: "Ask a question", icon: "❓" }
      ]
    ];

    setMessages((prev) => [
      ...prev,
      {
        id: messageId,
        text: "",
        isUser,
        timestamp: new Date(),
        isStreaming: true,
        images: shouldAddImages ? sampleImages[Math.floor(Math.random() * sampleImages.length)] : undefined,
        quickReplies: shouldAddQuickReplies ? quickReplyOptions[Math.floor(Math.random() * quickReplyOptions.length)] : undefined,
      },
    ]);
    return messageId;
  }, [messages]);

  const updateStreamingMessage = useCallback((messageId: string, newText: string) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? { ...msg, text: newText, isStreaming: true }
          : msg
      )
    );
  }, []);

  const finishStreamingMessage = useCallback((messageId: string) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? { ...msg, isStreaming: false }
          : msg
      )
    );
  }, []);

  const conversation = useConversation({
    micMuted, // Control mic muting via SDK
    onConnect: () => {
      console.log("✅ Connected to ElevenLabs agent");
      setCallStartTime(new Date());
      setError(null);
      // Set mic state based on mode
      if (!enableContinuousListening) {
        console.log("🔇 Mic muted - Push-to-Talk mode");
        setMicMuted(true);
      } else {
        console.log("🎤 Mic unmuted - Continuous listening mode");
        setMicMuted(false);
      }
    },
    onDisconnect: () => {
      console.log("❌ Disconnected from ElevenLabs agent");
      setCallStartTime(null);
    },
    onMessage: (message) => {
      console.log("🎤 RAW Message received:", JSON.stringify(message, null, 2));

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const msgAny = message as any;
      
      // ElevenLabs uses 'source' and 'role' instead of 'type'
      const messageText = msgAny.message;
      const isUser = msgAny.source === "user" || msgAny.role === "user";
      const isAgent = msgAny.source === "ai" || msgAny.role === "agent";

      console.log("📋 Message source:", msgAny.source, "role:", msgAny.role);

      // Handle user messages
      if (isUser && messageText) {
        console.log("👤 User transcript:", messageText);
        setIsUserSpeaking(false);
        addMessage(messageText, true);
        console.log("✅ Added user message to chat");
      }

      // Handle agent/AI responses with streaming
      if (isAgent && messageText) {
        console.log("🤖 Agent response:", messageText);
        setIsAISpeaking(true);
        const messageId = startStreamingMessage(false);
        console.log("✅ Started streaming agent message");

        // Simulate streaming by adding words progressively
        let currentText = "";
        const words = messageText.split(" ");
        let wordIndex = 0;

        const streamInterval = setInterval(() => {
          if (wordIndex < words.length) {
            currentText += (wordIndex > 0 ? " " : "") + words[wordIndex];
            updateStreamingMessage(messageId, currentText);
            wordIndex++;
          } else {
            clearInterval(streamInterval);
            finishStreamingMessage(messageId);
            setIsAISpeaking(false);
            console.log("✅ Finished streaming agent message");
          }
        }, 50); // Faster streaming for better UX
      }

      // Handle speaking state changes (if ElevenLabs sends these)
      if (msgAny.type === "user_started_speaking" || msgAny.type === "speech_started") {
        console.log("🎙️ User started speaking");
        setIsUserSpeaking(true);
      }

      if (msgAny.type === "user_stopped_speaking" || msgAny.type === "speech_stopped") {
        console.log("🔇 User stopped speaking");
        setIsUserSpeaking(false);
      }
    },
    onError: (error) => {
      console.error("Conversation error:", error);
      setError("Connection error. Please try again.");
      setIsConnecting(false);
    },
  });

  const startConversation = useCallback(async () => {
    console.log("🚀 Starting conversation...");
    setIsConnecting(true);
    setError(null);
    setMessages([]);
    
    // Set initial mic state based on mode
    setMicMuted(!enableContinuousListening);

    try {
      // Request microphone permission only if continuous listening is enabled
      if (enableContinuousListening) {
        console.log("🎤 Requesting microphone permission for continuous listening...");
        await navigator.mediaDevices.getUserMedia({ audio: true });
        console.log("✅ Microphone permission granted");
      }

      // Get token from edge function
      console.log("🔑 Fetching conversation token...");
      const response = await fetch(
        `https://pejfwjmtrkpciyydttvd.supabase.co/functions/v1/elevenlabs-conversation-token`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlamZ3am10cmtwY2l5eWR0dHZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgxMjA2NDksImV4cCI6MjA4MzY5NjY0OX0.QBUpOgLPbbabv3K99wIEiHJykY3YitWMVfeuptM_mCU",
            "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlamZ3am10cmtwY2l5eWR0dHZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgxMjA2NDksImV4cCI6MjA4MzY5NjY0OX0.QBUpOgLPbbabv3K99wIEiHJykY3YitWMVfeuptM_mCU",
          },
          body: JSON.stringify({ agentId }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.error("❌ Token fetch failed:", errorData);
        throw new Error(errorData.error || "Failed to get conversation token");
      }

      const data = await response.json();
      console.log("✅ Token received:", data.token ? "Yes" : "No");

      if (!data?.token) {
        throw new Error("No token received from server");
      }

      // Start the conversation with WebRTC
      console.log("🎯 Starting WebRTC session...");
      await conversation.startSession({
        conversationToken: data.token,
        connectionType: "webrtc",
      });
      console.log("🎉 Session started successfully!");
      console.log(`📡 Continuous listening mode: ${enableContinuousListening ? 'ENABLED' : 'DISABLED (Push-to-Talk)'}`);
    } catch (err) {
      console.error("💥 Failed to start conversation:", err);
      setError(err instanceof Error ? err.message : "Failed to start conversation");
    } finally {
      setIsConnecting(false);
    }
  }, [conversation, agentId, enableContinuousListening]);

  const testMessage = useCallback(() => {
    console.log("🧪 Adding test messages...");
    addMessage("Hello! This is a test user message.", true);
    setTimeout(() => {
      const messageId = startStreamingMessage(false);
      let testText = "";
      const testWords = ["Hello!", "This", "is", "a", "test", "AI", "response.", "The", "streaming", "is", "working!", "Check", "out", "the", "images", "and", "quick", "replies", "below!"];
      let wordIndex = 0;

      const testInterval = setInterval(() => {
        if (wordIndex < testWords.length) {
          testText += (wordIndex > 0 ? " " : "") + testWords[wordIndex];
          updateStreamingMessage(messageId, testText);
          wordIndex++;
        } else {
          clearInterval(testInterval);
          finishStreamingMessage(messageId);
        }
      }, 150);
    }, 1000);
  }, [addMessage, startStreamingMessage, updateStreamingMessage, finishStreamingMessage]);

  const stopConversation = useCallback(async () => {
    await conversation.endSession();
    setCallStartTime(null);
  }, [conversation]);

  const startSpeaking = useCallback(async () => {
    if (enableContinuousListening) {
      console.log("🎤 Continuous listening is enabled - mic is already active");
      return;
    }

    console.log("🎤 Unmuting mic for push-to-talk...");
    try {
      // Request microphone permission when starting to speak (if not already granted)
      await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicMuted(false); // Unmute the mic in ElevenLabs SDK
      setIsUserSpeaking(true);
      console.log("✅ Mic unmuted - user can speak");
    } catch (err) {
      console.error("❌ Failed to access microphone:", err);
      setError("Failed to access microphone");
    }
  }, [enableContinuousListening]);

  const stopSpeaking = useCallback(async () => {
    if (enableContinuousListening) {
      console.log("🔇 Continuous listening is enabled - mic stays active");
      return;
    }

    console.log("🔇 Muting mic after speaking...");
    setMicMuted(true); // Mute the mic in ElevenLabs SDK
    setIsUserSpeaking(false);
    console.log("✅ Mic muted - push-to-talk stopped");
  }, [enableContinuousListening]);

  const interruptAgent = useCallback(async () => {
    console.log("✋ Interrupting agent...");
    setIsAISpeaking(false);
    if (!enableContinuousListening) {
      setIsUserSpeaking(false);
      setMicMuted(true); // Mute mic when interrupting in push-to-talk mode
    }
    console.log("✅ Agent interrupted");
  }, [enableContinuousListening]);

  return {
    status: conversation.status,
    isSpeaking: isAISpeaking, // Keep for backward compatibility, but now represents AI speaking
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
    addMessage, // Expose addMessage for quick replies
    enableContinuousListening, // Expose for debugging
  };
}
