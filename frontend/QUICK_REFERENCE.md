# 🚀 Modern UI - Quick Reference Card

## Component Imports
```jsx
import {
  Button, Card, Input, Select, Badge, Alert, Modal,
  Dropdown, Avatar, TagInput, Skeleton, Toast, Spinner, Stepper
} from './components/ModernComponents';

import { useTheme } from './context/ThemeContext';
```

## Button Variants
```jsx
<Button variant="primary">Submit</Button>
<Button variant="secondary">Cancel</Button>
<Button variant="ghost">Learn More</Button>
<Button variant="danger">Delete</Button>
<Button size="sm" | "md" | "lg">Text</Button>
<Button loading>Processing...</Button>
<Button disabled>Disabled</Button>
<Button fullWidth>Full Width</Button>
```

## Form Components
```jsx
// Input
<Input label="Email" type="email" required />
<Input label="Name" error="Name is required" />
<Input label="Bio" success="Profile updated!" />

// Select
<Select
  label="Category"
  options={[{ value: 'x', label: 'Option' }]}
  value={state}
  onChange={setState}
/>

// TagInput
<TagInput
  tags={tags}
  onTagsChange={setTags}
  placeholder="Add tags..."
  maxTags={10}
/>
```

## Cards & Badges
```jsx
// Card
<Card>Content</Card>
<Card elevated>Prominent Card</Card>
<Card hoverable>Interactive Card</Card>

// Badge
<Badge variant="success">Active</Badge>
<Badge variant="error">Inactive</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="info">Info</Badge>
<Badge closeable onClose={() => {}}>Closeable</Badge>
```

## Alerts
```jsx
<Alert type="success" title="Success!">Message</Alert>
<Alert type="error" title="Error">Message</Alert>
<Alert type="warning" title="Warning">Message</Alert>
<Alert type="info" title="Info">Message</Alert>
<Alert dismissible>Dismissible Alert</Alert>
```

## Modals
```jsx
const [isOpen, setIsOpen] = useState(false);

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Modal Title"
  size="md" // sm | md | lg
  footer={<Button>Submit</Button>}
>
  Content here
</Modal>
```

## Avatars
```jsx
<Avatar size="sm" src="url" alt="Name" />
<Avatar size="md" alt="Name" status="online" />
<Avatar size="lg" alt="Name" statusColor="yellow" />
<Avatar size="xl" alt="Name" />
```

## Loading States
```jsx
<Spinner size="md" text="Loading..." />
<Skeleton count={3} height={12} width="200px" />
<Button loading>Processing...</Button>
```

## Stepper
```jsx
<Stepper
  steps={['Step 1', 'Step 2', 'Step 3']}
  activeStep={current}
  onStepChange={setCurrent}
  variant="horizontal" // or "vertical"
/>
```

## Dark Mode Toggle
```jsx
import { useTheme } from './context/ThemeContext';
import { Moon, Sun } from 'lucide-react';

function ThemeToggle() {
  const { isDarkMode, toggleTheme } = useTheme();
  return (
    <button onClick={toggleTheme}>
      {isDarkMode ? <Sun /> : <Moon />}
    </button>
  );
}
```

## CSS Variables

### Colors (Light Mode)
```css
--bg-primary: #ffffff
--bg-secondary: #f8fafc
--bg-tertiary: #f1f5f9
--text-primary: #0f172a
--text-secondary: #475569
--text-tertiary: #94a3b8
--border-light: #e2e8f0
--color-brand-500: #10b981
--color-brand-600: #059669
```

### Spacing
```css
--space-1: 4px      --space-2: 8px      --space-3: 12px
--space-4: 16px     --space-5: 20px     --space-6: 24px
--space-8: 32px     --space-10: 40px    --space-12: 48px
```

### Typography
```css
--text-xs: 0.75rem     --text-sm: 0.875rem    --text-base: 1rem
--text-lg: 1.125rem    --text-xl: 1.25rem     --text-2xl: 1.5rem
--text-3xl: 1.875rem   --text-4xl: 2.25rem

--font-light: 300      --font-normal: 400     --font-medium: 500
--font-semibold: 600   --font-bold: 700       --font-extrabold: 800
```

### Shadows
```css
--shadow-xs: small shadow
--shadow-sm: 0 1px 3px rgba(0,0,0,0.1)
--shadow-md: medium shadow
--shadow-lg: large shadow
--shadow-xl: extra large shadow
```

### Radius
```css
--radius-sm: 6px       --radius-md: 8px       --radius-lg: 12px
--radius-xl: 16px      --radius-2xl: 20px     --radius-full: 9999px
```

## Common Patterns

### Profile Card
```jsx
<Card>
  <Avatar size="lg" />
  <h3>Name</h3>
  <Badge>Premium</Badge>
  <Button fullWidth>View Profile</Button>
</Card>
```

### Form Section
```jsx
<form>
  <Input label="Name" required />
  <Select label="Category" options={opts} />
  <TagInput tags={tags} onTagsChange={setTags} />
  <Button>Submit</Button>
</form>
```

### Post Card
```jsx
<Card>
  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
    <div>
      <Avatar size="md" />
      <h4>Title</h4>
    </div>
    <Badge>Active</Badge>
  </div>
  <p>Content...</p>
  <div style={{ display: 'flex', gap: '12px' }}>
    <Button size="sm" variant="secondary">Like</Button>
    <Button size="sm" variant="secondary">Share</Button>
  </div>
</Card>
```

## Styling Tips

### Use Variables
```jsx
// ✅ Good
padding: var(--space-4)
color: var(--text-primary)
border-radius: var(--radius-lg)

// ❌ Avoid
padding: 16px
color: #0f172a
border-radius: 12px
```

### Responsive Flexbox
```jsx
style={{
  display: 'flex',
  flexDirection: 'row',
  gap: 'var(--space-4)',
  flexWrap: 'wrap'
}}
```

### Responsive Grid
```jsx
style={{
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: 'var(--space-6)'
}}
```

## Common Mistakes to Avoid

❌ Hardcoding colors instead of using variables  
❌ Forgetting to add labels to form inputs  
❌ Not handling loading states in forms  
❌ Skipping error messages for required fields  
❌ Using hardcoded padding/margin instead of variables  
❌ Not testing dark mode  
❌ Forgetting alt text on images  
❌ Using 'any' type instead of specific props  

## File Structure
```
components/
├── ModernComponents.jsx    ← Import from here
├── ModernComponents.css    ← Auto-imported
└── ...other components

context/
├── ThemeContext.js         ← For dark mode
└── UserContext.js

design-system.css           ← All design tokens
```

## Setup Check
- [x] `design-system.css` imported in `index.css`
- [x] `ThemeProvider` wraps App.js
- [x] Modern components can be imported
- [x] Dark mode context available

## Quick Testing
1. Import component: `import { Button } from './components/ModernComponents'`
2. Add to JSX: `<Button>Test</Button>`
3. Toggle dark mode: `localStorage.setItem('theme-mode', 'dark')`
4. Verify styles apply

## Performance Tips
- Use `React.memo()` for list items
- Lazy load heavy components
- Use `will-change` for animations
- Defer non-critical animations
- Test on mobile devices

## Accessibility Checklist
- [ ] All form inputs have labels
- [ ] Buttons have clear labels
- [ ] Focus indicators visible
- [ ] Color not sole means of communication
- [ ] Alt text on all images
- [ ] Keyboard navigation works
- [ ] ARIA attributes where needed

---

**Keep this card handy while implementing!** 📌  
For detailed info, see `MODERN_UI_GUIDE.md`
