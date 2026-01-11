# Mobile Carousel Visual Test Guide

## Quick Test (2 minutes)

### Step 1: Open Mobile View
```bash
# Dev server should be running on http://localhost:8081
```

1. Open Chrome DevTools (F12 or Cmd+Option+I on Mac)
2. Click the device toolbar icon (or Ctrl+Shift+M / Cmd+Shift+M)
3. Select "iPhone 12 Pro" from the device dropdown (375x812)

### Step 2: Test the Chat Interface

1. **Click "Test Messages"** button at the bottom
2. Wait for messages to appear with carousel

### Step 3: Visual Checks ✓

#### Check 1: No Horizontal Scroll
- [ ] Scroll the page left/right - page should NOT scroll horizontally
- [ ] All content should stay within the viewport width

#### Check 2: User Message
- [ ] Black bubble on the right side
- [ ] Text is fully visible (not cut off)
- [ ] Bubble width is less than full screen
- [ ] Text wraps to multiple lines if long

#### Check 3: Agent Message (with carousel)
- [ ] White bubble on the left side
- [ ] Text is fully visible above carousel
- [ ] Text wraps properly without truncation
- [ ] Bubble + carousel stay within viewport

#### Check 4: Carousel Behavior
- [ ] Carousel cards are visible and properly sized
- [ ] Can swipe left/right smoothly
- [ ] Cards snap into position
- [ ] "Swipe to see more" hint visible
- [ ] Dot indicators show current position
- [ ] No carousel overflow beyond the white bubble

#### Check 5: Quick Replies (if visible)
- [ ] Quick reply buttons wrap to multiple rows if needed
- [ ] All buttons fully visible
- [ ] Buttons stay within the agent message container

## Detailed Test Scenarios

### Scenario A: Very Long Message
Expected: Text wraps to multiple lines, no ellipsis truncation

### Scenario B: Multiple Carousels
1. Click "Test Messages" multiple times
2. Expected: Each carousel stays within its bubble bounds
3. Expected: Page scrolls vertically, not horizontally

### Scenario C: Different Screen Sizes

Test on these viewport widths:
- [ ] 320px (iPhone SE) - smallest mobile
- [ ] 375px (iPhone 12 Pro) - standard mobile
- [ ] 414px (iPhone 14 Pro Max) - large mobile
- [ ] 768px (iPad) - tablet
- [ ] 1024px (Desktop) - should show multiple carousel cards

### Scenario D: Real Conversation Flow
1. Start a voice call (needs ElevenLabs API key)
2. Speak a long message
3. Wait for agent response with potential carousel
4. Verify all content stays within bounds

## Common Issues to Watch For

### ❌ Bad: Content Extends Beyond Viewport
If you can scroll the page horizontally, the fix didn't work.

**What to check:**
- Browser console for errors
- Verify all changes were saved
- Hard refresh (Cmd+Shift+R / Ctrl+Shift+R)

### ❌ Bad: Text Getting Cut Off
If messages show "..." or text is clipped:

**What to check:**
- Verify `overflow-wrap-anywhere` class is applied
- Check for conflicting CSS with `line-clamp` or `text-overflow`
- Inspect element in DevTools to see computed styles

### ❌ Bad: Carousel Cards Too Wide
If carousel breaks bubble bounds:

**What to check:**
- Verify carousel cards use `w-[85%] sm:w-[260px]`
- Check parent has `min-w-0` applied
- Inspect computed width in DevTools

## Success Criteria

✅ **The fix is working if:**
1. No horizontal scroll on any screen size
2. All text fully visible and wrapped
3. Carousel cards scroll within their container
4. User and agent messages both within 85% width
5. Content looks good on mobile (320px) through desktop (1920px)

## Performance Check

While testing, also verify:
- [ ] Smooth scrolling (60fps on mobile)
- [ ] No layout shift when carousel loads
- [ ] Images load without blocking UI
- [ ] Swipe gestures feel responsive

## Browser Compatibility

Test on:
- [ ] Chrome Mobile (DevTools emulation)
- [ ] Safari iOS (if available)
- [ ] Firefox Mobile (DevTools emulation)

## Automated Test Ideas (Future)

```typescript
// Playwright test example
test('carousel stays within viewport on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('http://localhost:8081');
  await page.click('button:has-text("Test Messages")');
  
  // Check no horizontal overflow
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  
  // Check carousel container width
  const carouselWidth = await page.locator('[class*="ImageCarousel"]').boundingBox();
  expect(carouselWidth.width).toBeLessThan(375); // Less than viewport
});
```

## Reporting Issues

If you find the carousel still overflows:

1. Take a screenshot showing the issue
2. Note the viewport size you're testing
3. Check browser console for errors
4. Note which specific message has the issue (user/agent)
5. Check the computed styles in DevTools on the carousel element

Share this info for debugging.
