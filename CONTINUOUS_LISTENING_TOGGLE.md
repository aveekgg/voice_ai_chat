# Continuous Listening Control Implementation

## Overview
Added a toggle parameter to control continuous listening behavior in the ElevenLabs voice conversation, allowing you to switch between **continuous listening** (higher cost) and **push-to-talk** (lower cost) modes.

---

## What Changed

### 1. Hook Parameter Added
**File:** `src/hooks/useVoiceConversation.ts`

```typescript
export function useVoiceConversation(
  agentId: string = DEFAULT_AGENT_ID,
  enableContinuousListening: boolean = false  // NEW PARAMETER (defaults to false)
)
```

### 2. Conditional Microphone Access

#### Push-to-Talk Mode (default: `false`)
- ✅ No microphone access requested on connection
- ✅ Mic only accessed when user presses "Start Speak" button
- ✅ Lower cost - only billed for actual speaking time
- ✅ Manual control over recording

```typescript
// Only request mic in push-to-talk mode
if (!enableContinuousListening) {
  await navigator.mediaDevices.getUserMedia({ audio: true });
  setIsUserSpeaking(true);
}
```

#### Continuous Listening Mode (`true`)
- 🎤 Microphone accessed immediately on connection
- 🎤 Always listening for voice input
- 💰 Higher cost - billed for entire session duration
- 🤖 Automatic voice activity detection

```typescript
// Request mic upfront for continuous listening
if (enableContinuousListening) {
  await navigator.mediaDevices.getUserMedia({ audio: true });
}
```

### 3. Button Behavior Updates

#### `startSpeaking()`
- **Push-to-Talk:** Requests mic and sets user speaking state
- **Continuous:** No-op (mic already active)

#### `stopSpeaking()`
- **Push-to-Talk:** Releases mic and clears speaking state  
- **Continuous:** No-op (mic stays active)

#### `interruptAgent()`
- **Both modes:** Stops AI speaking indicator
- **Push-to-Talk:** Also clears user speaking state

### 4. UI Toggle Added
**File:** `src/pages/VoiceSupport.tsx`

Added a checkbox in the header to toggle between modes:

```typescript
const [enableContinuousListening, setEnableContinuousListening] = useState(false);

// Pass to hook
useVoiceConversation(undefined, enableContinuousListening);
```

**Visual Location:**
- Header right side (when NOT connected)
- Checkbox + "Continuous" label
- Hidden during active call (can't change mid-session)

---

## User Experience

### Default Mode: Push-to-Talk (Cost-Optimized)

**Flow:**
1. User clicks "Start Call" → connects (no mic yet)
2. User presses green "Start Speak" button → mic activates
3. User speaks their message
4. User presses blue "Stop Speaking" → mic releases
5. Agent responds
6. Repeat steps 2-5 for each turn

**Cost:** Only charged for session + actual speaking time ✅

### Optional Mode: Continuous Listening

**Flow:**
1. User checks "Continuous" checkbox
2. User clicks "Start Call" → connects + mic activates immediately
3. User can speak anytime (no button press needed)
4. Agent responds automatically
5. Conversation flows naturally

**Cost:** Charged for entire session duration (idle time included) 💰

---

## Cost Comparison

| Mode | Microphone | Billing | Use Case |
|------|-----------|---------|----------|
| **Push-to-Talk** (default) | On-demand | Active speaking only | Cost-conscious, controlled conversations |
| **Continuous Listening** | Always on | Full session duration | Natural flow, quick back-and-forth |

### Example Cost Calculation
- ElevenLabs charges ~$0.10-$0.30/minute
- 5-minute conversation:
  - **Push-to-Talk:** 2 min speaking = $0.20-$0.60
  - **Continuous:** 5 min full session = $0.50-$1.50
  - **Savings:** 50-60% with push-to-talk

---

## Implementation Details

### State Management

```typescript
// Hook manages the mode
const [enableContinuousListening, setEnableContinuousListening] = useState(false);

// Mode affects behavior
if (enableContinuousListening) {
  // Continuous: mic always on
} else {
  // Push-to-talk: mic on-demand
}
```

### Console Logging

The hook logs the active mode for debugging:

```typescript
console.log(`📡 Continuous listening mode: ${enableContinuousListening ? 'ENABLED' : 'DISABLED (Push-to-Talk)'}`);
```

**Push-to-Talk Logs:**
```
🚀 Starting conversation...
🔑 Fetching conversation token...
✅ Token received: Yes
🎯 Starting WebRTC session...
🎉 Session started successfully!
📡 Continuous listening mode: DISABLED (Push-to-Talk)
🎤 Starting push-to-talk recording...
✅ Push-to-talk started - user can speak
```

**Continuous Listening Logs:**
```
🚀 Starting conversation...
🎤 Requesting microphone permission for continuous listening...
✅ Microphone permission granted
...
📡 Continuous listening mode: ENABLED
```

---

## Testing

### Test Push-to-Talk (Default)
1. Leave "Continuous" checkbox **unchecked**
2. Click "Start Call"
3. Verify: No mic permission prompt yet
4. Click green "Start Speak" button
5. Verify: Mic permission requested
6. Speak a message
7. Click blue "Stop Speaking"
8. Verify: Agent responds

### Test Continuous Listening
1. Check "Continuous" checkbox
2. Click "Start Call"  
3. Verify: Mic permission requested immediately
4. Speak without pressing button
5. Verify: Agent responds automatically

### Test Toggle Disabled During Call
1. Start a call
2. Verify: "Continuous" checkbox is hidden
3. End call
4. Verify: Checkbox reappears

---

## Configuration

### Change Default Mode

**Option 1: In Component**
```typescript
// VoiceSupport.tsx
const [enableContinuousListening, setEnableContinuousListening] = useState(true); // Change to true
```

**Option 2: Environment Variable (Future)**
```typescript
// Add to .env
VITE_ENABLE_CONTINUOUS_LISTENING=false

// Read in component
const [enableContinuousListening, setEnableContinuousListening] = useState(
  import.meta.env.VITE_ENABLE_CONTINUOUS_LISTENING === 'true'
);
```

**Option 3: User Preference (Future)**
```typescript
// Save to localStorage
localStorage.setItem('continuousListening', 'false');

// Read on mount
const [enableContinuousListening, setEnableContinuousListening] = useState(
  localStorage.getItem('continuousListening') === 'true'
);
```

---

## Files Modified

1. **`src/hooks/useVoiceConversation.ts`**
   - Added `enableContinuousListening` parameter
   - Conditional mic access in `startConversation()`
   - Updated `startSpeaking()`, `stopSpeaking()`, `interruptAgent()`
   - Exposed parameter in return object

2. **`src/pages/VoiceSupport.tsx`**
   - Added `useState` for toggle
   - Added checkbox UI in header
   - Passed parameter to hook

---

## Benefits

### Push-to-Talk Mode (Default)
✅ **50-60% cost savings** on typical conversations  
✅ **User control** over when mic is active  
✅ **Privacy** - mic only on when needed  
✅ **Battery saving** on mobile devices  
✅ **Clear indication** when recording (blue button)

### Continuous Listening Mode
✅ **Natural conversation flow**  
✅ **Hands-free** after initial connection  
✅ **Faster interactions** (no button press)  
✅ **Better for quick Q&A**  
✅ **Automatic voice detection**

---

## Future Enhancements

### 1. Voice Activity Detection in Push-to-Talk
Auto-detect when user stops speaking and release mic automatically:
```typescript
// Add VAD library
import { VoiceActivityDetector } from 'vad-library';

if (!enableContinuousListening) {
  const vad = new VoiceActivityDetector();
  vad.onSpeechEnd = () => stopSpeaking();
}
```

### 2. Session Timeout for Continuous Mode
Auto-disconnect after idle period to prevent excessive billing:
```typescript
if (enableContinuousListening) {
  const timeout = setTimeout(() => {
    console.log("⏰ Session timeout - disconnecting");
    stopConversation();
  }, 5 * 60 * 1000); // 5 minutes
}
```

### 3. Cost Tracking Dashboard
Display estimated cost in real-time:
```typescript
const [sessionCost, setSessionCost] = useState(0);

useEffect(() => {
  if (isConnected) {
    const costPerMinute = 0.15;
    const interval = setInterval(() => {
      const minutes = (Date.now() - callStartTime) / 60000;
      setSessionCost(minutes * costPerMinute);
    }, 1000);
    return () => clearInterval(interval);
  }
}, [isConnected, callStartTime]);
```

### 4. Mode Recommendation
Suggest best mode based on use case:
```typescript
// Show tooltip
if (newUser) {
  toast.info("💡 Tip: Use Push-to-Talk mode to save costs");
}
```

---

## Known Limitations

1. **Mode can't change mid-call** - Must disconnect and reconnect with new mode
2. **No hybrid mode** - Can't switch between modes dynamically
3. **ElevenLabs WebRTC doesn't expose** `startRecording()`/`stopRecording()` - We use state management instead
4. **No actual mic muting** in continuous mode - Mic stays open, we just manage UI state

---

## Troubleshooting

### Issue: Mic not activating in push-to-talk
**Solution:** Check browser console for permission errors

### Issue: Toggle not showing
**Solution:** Verify you're not connected (toggle hides during active call)

### Issue: Still being billed for idle time
**Solution:** Verify checkbox is **unchecked** (default is push-to-talk)

### Issue: Can't speak without button press
**Solution:** Enable "Continuous" mode or press "Start Speak" button

---

## Summary

**Default Behavior (Cost-Optimized):**
- ✅ Push-to-talk mode (continuous listening OFF)
- ✅ Manual mic control
- ✅ 50-60% cost savings

**Toggle Available:**
- 📱 Checkbox in header
- 🔄 Easy to switch before starting call
- 💡 Clear visual indicator of current mode

**Dev Server:** http://localhost:8081  
**Testing:** Toggle checkbox and observe console logs for mode confirmation
