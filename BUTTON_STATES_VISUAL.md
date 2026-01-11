# Push-to-Talk Button States - Visual Guide

## Button States Overview

```
┌─────────────────────────────────────────────────────┐
│               CONVERSATION STATES                    │
└─────────────────────────────────────────────────────┘

STATE 1: NOT CONNECTED
┌──────────────┐
│      🎧      │  ← Green circle, Headphones icon
│  Start Call  │
└──────────────┘
Action: Connects to ElevenLabs


STATE 2: READY TO SPEAK
┌──────────────┐
│      🎤      │  ← Green circle, Microphone icon
│Press to speak│
└──────────────┘
Action: User starts speaking


STATE 3: USER SPEAKING
┌──────────────┐
│   🎤 ~~~~ 💭 │  ← Blue circle + pulse animation
│Release to    │
│   finish     │
└──────────────┘
Action: User stops speaking


STATE 4: AGENT SPEAKING
┌──────────────┐
│   ⏹️ ~~~~ 🤖 │  ← Red circle + pulse animation
│  Stop Agent  │
└──────────────┘
Action: Interrupts agent


STATE 5: DISCONNECTED (after call)
┌──────────────┐
│      🎧      │  ← Back to green, Headphones
│  Start Call  │
└──────────────┘
Action: Start new call
```

---

## Full UI Layout

```
┌─────────────────────────────────────────────┐
│  🎧  Support              🟢 Connected      │ ← Header
│       2:34                                  │   (Timer only when connected)
├─────────────────────────────────────────────┤
│                                             │
│  Hey there, I'm Alexis...  ⏰ 07:15 PM     │ ← Agent message
│                                             │   (White bubble, left)
│  ┌─────┐ ┌─────┐ ┌─────┐                   │
│  │ Img │ │ Img │ │ Img │ 👆 Swipe →        │ ← Carousel
│  └─────┘ └─────┘ └─────┘                   │
│  ● ○ ○                                      │ ← Dots indicator
│                                             │
│  ✅ Yes  ℹ️ Tell me more  ❌ No thanks      │ ← Quick replies
│                                             │
│                     Hey, hi Alexis...       │ ← User message
│                               ⏰ 07:15 PM   │   (Black bubble, right)
│                                             │
│  [AUTO-SCROLLS TO HERE] ⬇️                  │
│                                             │
├─────────────────────────────────────────────┤
│                                             │
│        ┌────────────────┐                   │ ← Footer
│        │   End Call 📞  │                   │   (Only when connected)
│        └────────────────┘                   │
│                                             │
│              ┌──────┐                       │
│              │  🎤  │  ← Push-to-Talk       │
│              └──────┘     (Changes state)   │
│         Press to speak                      │
│                                             │
└─────────────────────────────────────────────┘
```

---

## State Transitions

```
                    ┌──────────────┐
                    │ NOT CONNECTED│
                    │   (Green)    │
                    └──────┬───────┘
                           │
                    Click "Start Call"
                           │
                           ▼
                    ┌──────────────┐
                    │    READY     │
                    │   (Green)    │
                    └──────┬───────┘
                           │
                    Press button
                           │
                           ▼
                    ┌──────────────┐
                    │   SPEAKING   │
                    │    (Blue)    │◄──────┐
                    └──────┬───────┘       │
                           │               │
                    Release button         │
                           │               │
                           ▼               │
                    ┌──────────────┐       │
            ┌──────►│   LISTENING  │       │
            │       │    (Green)   │       │
            │       └──────┬───────┘       │
            │              │               │
            │     Agent starts speaking    │
            │              │               │
            │              ▼               │
            │       ┌──────────────┐       │
            │       │AGENT SPEAKING│       │
            │       │    (Red)     │       │
            │       └──────┬───────┘       │
            │              │               │
            │    Agent finishes OR         │
            │    Press interrupt           │
            │              │               │
            └──────────────┘               │
                                           │
            User wants to speak again ─────┘
```

---

## Visual Indicators

### Colors
```
🟢 GREEN  = Ready / Available
    - Start call (not connected)
    - Ready to speak (connected)
    
🔵 BLUE   = User active
    - User is speaking
    - Pulsing animation
    
🔴 RED    = Agent active / Interrupt
    - Agent is speaking
    - Can interrupt
    - Pulsing animation
    
⚪ GRAY   = Disabled
    - Connection error
    - Not available
```

### Icons
```
🎧 Headphones = Call function
🎤 Microphone = Speaking/Ready
🚫 Mic-Off    = Stop speaking
⏹️  Stop       = Interrupt
📞 Phone-Off  = End call
```

### Animations
```
Pulse Ring (~~~):
- Appears during active speech
- Blue for user
- Red for agent
- Smooth breathing effect

Scale Effect:
- Button press: scale(0.95)
- Active state: slight grow
- Smooth transitions
```

---

## Mobile Layout (Compact)

```
┌─────────────────────┐
│ 🎧 Support  2:34    │
├─────────────────────┤
│                     │
│ Message bubbles...  │
│ Auto-scroll here ⬇️  │
│                     │
├─────────────────────┤
│   [End Call 📞]     │
│                     │
│      ┌────┐         │
│      │ 🎤 │         │
│      └────┘         │
│   Press to speak    │
└─────────────────────┘
```

---

## Desktop Layout (Spacious)

```
┌──────────────────────────────────┐
│  🎧  Support        2:34 ⏱️       │
├──────────────────────────────────┤
│                                  │
│  Message bubbles with carousels  │
│  More space for multiple cards   │
│  Auto-scrolls smoothly ⬇️         │
│                                  │
├──────────────────────────────────┤
│      [End Call 📞]               │
│                                  │
│          ┌─────────┐             │
│          │    🎤   │             │
│          └─────────┘             │
│       Press to speak             │
│                                  │
└──────────────────────────────────┘
```

---

## Interaction Patterns

### Single Tap Flow
```
👆 Tap → Action happens immediately
Examples:
- Green button → Start speaking
- Blue button → Stop speaking
- Red button → Interrupt agent
```

### No Hold Required
```
✅ Tap once to start
✅ Tap again to stop
❌ No need to hold button down
```

### Clear Feedback
```
Button changes:
- Color shifts immediately
- Icon updates
- Text label changes
- Animation starts/stops
```

---

## Accessibility Features

### Visual
- Clear color coding
- Icon + text combination
- Size sufficient for touch (64x64px)
- High contrast

### Text
- Descriptive labels
- State-based text
- No color-only communication

### Interaction
- Single tap (not swipe/hold)
- Large touch target
- Clear active state
- Keyboard accessible

---

## Error States

### Connection Failed
```
┌──────────────┐
│      🚫      │  ← Gray, disabled
│  Not Connected│
└──────────────┘
```

### Microphone Denied
```
┌──────────────┐
│      🎤🚫     │  ← Gray + warning
│ Mic Blocked  │
└──────────────┘
```

---

## Testing Checklist

Visual States:
- [ ] Green button shows when ready
- [ ] Blue button + pulse when speaking
- [ ] Red button + pulse when agent talks
- [ ] Smooth color transitions
- [ ] Icons update correctly

Interactions:
- [ ] Tap green → starts speaking
- [ ] Tap blue → stops speaking
- [ ] Tap red → interrupts agent
- [ ] End call → disconnects
- [ ] Start call → connects

Auto-Scroll:
- [ ] New message → scrolls down
- [ ] Streaming text → stays at bottom
- [ ] Smooth animation
- [ ] Works on mobile
- [ ] Works with carousel

Responsive:
- [ ] Mobile: Compact layout
- [ ] Tablet: Medium layout
- [ ] Desktop: Full layout
- [ ] All sizes: Button accessible

---

## User Education

### First-Time Use Flow

```
Step 1: Show tooltip
┌────────────────────────┐
│ Tap to start speaking  │ ← Hint on first load
└────────────────────────┘
        ▼
    [Green 🎤]

Step 2: User taps
    [Blue 🎤]
┌────────────────────────┐
│ Now speaking!          │
│ Tap again to finish    │
└────────────────────────┘

Step 3: Agent responds
    [Red ⏹️]
┌────────────────────────┐
│ Tap to interrupt if    │
│ needed                 │
└────────────────────────┘
```

### Quick Reference (Always Visible)
```
Button colors mean:
🟢 Ready  🔵 Speaking  🔴 Agent
```
