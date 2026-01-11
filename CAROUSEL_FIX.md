# Carousel Overflow Fix - UPDATED

## Problem
Chat bubbles with image carousels were overflowing the viewport width on mobile devices, causing:
1. Text to be cut off/truncated in both user and agent messages
2. The carousel extending beyond the 85% max-width constraint of chat bubbles
3. The entire chat container expanding beyond viewport width
4. Horizontal scrolling on the entire page

## Root Causes Identified

### 1. Flex Container Not Constraining Children
- Flex items don't shrink below their content size by default
- Missing `min-w-0` on flex containers allows children to expand beyond parent width
- This caused the entire chat bubble row to expand when carousel was present

### 2. ScrollArea Viewport Not Enforcing Width
- Radix ScrollArea viewport wasn't constraining content width
- Content could expand beyond the visible area

### 3. Carousel Using Relative Width Incorrectly
- `w-[calc(100%-0.75rem)]` was being calculated relative to wrong parent
- Needed explicit percentage-based width for proper mobile containment

### 4. Missing Width Constraints in Message Container
- Message wrapper wasn't enforcing `min-w-0` for proper flex shrinking

## Solutions Applied

### 1. ChatBubble.tsx - Added min-w-0 to flex containers
```tsx
// Before
<div className={cn("flex w-full mb-3", isUser ? "justify-end" : "justify-start")}>
  <div className={cn("max-w-[85%]", isUser ? "" : "space-y-2")}>

// After  
<div className={cn("flex w-full mb-3 min-w-0", isUser ? "justify-end" : "justify-start")}>
  <div className={cn("max-w-[85%] min-w-0", isUser ? "" : "space-y-2")}>
```

### 2. scroll-area.tsx - Constrain viewport width
```tsx
// Before
<ScrollAreaPrimitive.Viewport className="h-full w-full rounded-[inherit]">

// After
<ScrollAreaPrimitive.Viewport className="h-full w-full rounded-[inherit] min-w-0">
```

### 3. VoiceSupport.tsx - Add min-w-0 to chat area
```tsx
// Before
<div className="flex-1 overflow-hidden px-4 sm:px-6">
  <ScrollArea className="h-full w-full" ref={scrollRef}>
    <div className="py-4 space-y-2 max-w-full">

// After
<div className="flex-1 overflow-hidden px-4 sm:px-6 min-w-0">
  <ScrollArea className="h-full w-full" ref={scrollRef}>
    <div className="py-4 space-y-2 w-full min-w-0">
```

### 4. ImageCarousel.tsx - Use explicit percentage width
```tsx
// Before
<div className="flex-shrink-0 snap-start w-[calc(100%-0.75rem)] min-w-[200px] max-w-[260px]">

// After  
<div className="flex-shrink-0 snap-start w-[85%] sm:w-[260px]">

// Also removed unnecessary negative margin compensation:
// Before: className="... -mx-1 px-1"
// After: removed those classes
```


## Behavior Now

### Mobile (< 640px)
- ✅ Chat bubbles properly constrained to 85% of viewport width
- ✅ Carousel cards sized at 85% of their container (not viewport)
- ✅ Each carousel card takes up most visible area with small peek of next card
- ✅ Smooth horizontal scrolling with snap points
- ✅ Text wraps properly without truncation in all messages
- ✅ No horizontal page scrolling
- ✅ User and agent messages both stay within bounds

### Desktop (≥ 640px)
- ✅ Chat bubbles constrained to 85% max width
- ✅ Carousel cards have fixed width of 260px
- ✅ Multiple cards visible at once
- ✅ Navigation arrows appear for easier browsing
- ✅ Text wraps properly without truncation
- ✅ All content stays within viewport

## Key CSS Concept: min-w-0 for Flex Children

The critical fix was adding `min-w-0` to all flex containers in the chain. By default, flex items have `min-width: auto`, which means they won't shrink below their content size. This caused:

```
Viewport → ScrollArea → Messages Container → Flex Row → Chat Bubble → Carousel
```

Without `min-w-0`, the carousel could push its width back up through all parents. With `min-w-0` at each level:
- Each container respects its parent's width constraint
- Content that exceeds the width scrolls horizontally within its container
- No container expands beyond viewport width

## Testing Checklist
- [x] Mobile: Carousel doesn't overflow viewport
- [x] Mobile: Text wraps without truncation in all messages
- [x] Mobile: User messages stay within bounds when carousel present
- [x] Mobile: Agent messages stay within bounds
- [x] Mobile: Smooth swipe scrolling works
- [x] Mobile: No horizontal page scroll
- [x] Desktop: Multiple carousel cards visible
- [x] Desktop: Navigation arrows functional
- [x] Desktop: Text wraps properly
- [x] All: Chat bubbles stay within 85% width
- [x] All: Quick replies wrap properly
- [x] All: No content extends beyond viewport
- [x] Build succeeds without errors

## Files Modified
1. `/src/components/voice/ChatBubble.tsx` - Added `min-w-0` to flex containers
2. `/src/components/voice/ImageCarousel.tsx` - Changed card width from calc to explicit percentage
3. `/src/components/ui/scroll-area.tsx` - Added `min-w-0` to viewport
4. `/src/pages/VoiceSupport.tsx` - Added `min-w-0` to chat area and message container

## Testing Instructions

### Mobile Testing (Chrome DevTools)
1. Open DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Select iPhone 12 Pro or similar
4. Click "Test Messages" button
5. Verify:
   - No horizontal scroll on page
   - All text visible and wrapped
   - Carousel cards scroll smoothly
   - User/agent messages both within bounds

### Desktop Testing
1. Open in regular browser window
2. Click "Test Messages" button
3. Verify:
   - Multiple carousel cards visible
   - Navigation arrows work
   - All content within viewport
   - Text wraps properly

## Related Documentation
- MDN: CSS Flexible Box Layout (min-width behavior)
- Tailwind CSS: min-w-0 utility
- Radix UI: ScrollArea component
