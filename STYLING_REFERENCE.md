# CSS & Styling Improvements - Complete Reference

## 🎨 Color System

### Primary Colors (Indigo Theme)
```css
#6366f1  /* Primary Main - Brand color */
#818cf8  /* Primary Light - Hover states */
#4f46e5  /* Primary Dark - Active states */
```

### Status Colors
```css
#10b981  /* Success - Health metrics */
#ef4444  /* Error - Alerts, warnings */
#f59e0b  /* Warning - Cautions */
#6366f1  /* Info - Information */
```

### Neutral Colors
```css
#f8fafc  /* Background light */
#f1f5f9  /* Background medium */
#e2e8f0  /* Borders */
#cbd5e1  /* Disabled */
#64748b  /* Text secondary */
#1e293b  /* Text primary */
```

---

## 🖼️ Component Styling

### AppBar / Header
```css
/* Gradient background */
background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
box-shadow: 0 10px 30px rgba(99, 102, 241, 0.3);

/* Toolbar */
display: flex;
justify-content: space-between;
align-items: center;
padding: 16px 24px;
```

### Cards
```css
/* Base styling */
border: none;
border-radius: 12px;
box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
transition: all 0.3s ease;

/* Hover state */
box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
transform: translateY(-4px);
```

### Stat Cards
```css
/* Border accent */
border-left: 4px solid [color];
background: linear-gradient(135deg, [color]20 0%, [color]10 100%);
padding: 20px;
border-radius: 8px;

/* Icon background */
background: [color]20;
padding: 12px;
border-radius: 8px;
```

### Buttons
```css
/* Base */
text-transform: none;
font-weight: 600;
border-radius: 8px;
padding: 10px 24px;
transition: all 0.3s ease;

/* Contained variant */
box-shadow: 0 4px 14px 0 rgba(99, 102, 241, 0.4);

/* Hover */
box-shadow: 0 6px 20px 0 rgba(99, 102, 241, 0.6);
transform: translateY(-2px);
```

### Text Fields
```css
/* Base */
border-radius: 8px;
transition: all 0.3s ease;

/* Focus state */
border-color: #6366f1;
background-color: #f8fafc;

/* Filled */
background-color: #f1f5f9;
```

### Chips
```css
/* Base */
background: transparent;
border: 1px solid #e2e8f0;
border-radius: 16px;
padding: 6px 12px;
font-weight: 500;

/* Hover */
background: #f1f5f9;
border-color: #6366f1;
```

---

## 📐 Spacing System

### Margin & Padding Units
```css
p: 1    /* 8px */
p: 2    /* 16px */
p: 3    /* 24px */
p: 4    /* 32px */

mt: 1   /* margin-top: 8px */
mb: 2   /* margin-bottom: 16px */
ml: 3   /* margin-left: 24px */
mx: auto /* margin horizontal auto (center) */
```

### Gap Between Elements
```css
gap: 1   /* 8px */
gap: 2   /* 16px */
gap: 3   /* 24px */
```

---

## 🎭 Gradient Styles

### Primary Gradient (Used in Headers)
```css
background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
```

### Stat Card Gradients
```css
/* Steps */
background: linear-gradient(135deg, #6366f120 0%, #6366f110 100%);

/* Heart Rate */
background: linear-gradient(135deg, #ef444420 0%, #ef444410 100%);

/* Sleep */
background: linear-gradient(135deg, #10b98120 0%, #10b98110 100%);

/* Streak */
background: linear-gradient(135deg, #f59e0b20 0%, #f59e0b10 100%);
```

---

## ✨ Animation & Transitions

### Standard Transition
```css
transition: all 0.3s ease;
```

### Specific Properties
```css
transition: background-color 0.3s ease;
transition: transform 0.3s ease;
transition: box-shadow 0.3s ease;
```

### Hover Effects
```css
/* Cards */
&:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

/* Buttons */
&:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px 0 rgba(99, 102, 241, 0.6);
}

/* Links */
&:hover {
  color: #4f46e5;
  text-decoration: underline;
}
```

---

## 🔤 Typography

### Font Family
```css
font-family: 'Inter', 'Roboto', -apple-system, BlinkMacSystemFont, 
             'Segoe UI', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
```

### Heading Sizes
```css
h1: 2.5rem (40px) | fontWeight: 700
h2: 2rem   (32px) | fontWeight: 700
h3: 1.75rem(28px) | fontWeight: 600
h4: 1.5rem (24px) | fontWeight: 600
h5: 1.25rem(20px) | fontWeight: 600
h6: 1rem   (16px) | fontWeight: 600
```

### Body Text
```css
body1: 1rem     (16px) | fontWeight: 400 | lineHeight: 1.5
body2: 0.875rem (14px) | fontWeight: 400 | lineHeight: 1.5
caption: 0.75rem (12px)| fontWeight: 400
```

### Font Weights
```css
300 /* Light */
400 /* Regular */
500 /* Medium */
600 /* Semibold */
700 /* Bold */
```

---

## 📱 Responsive Breakpoints

### Screen Sizes
```css
xs: 0px          /* Mobile */
sm: 600px        /* Mobile landscape */
md: 960px        /* Tablet */
lg: 1280px       /* Desktop */
xl: 1920px       /* Large desktop */
```

### Usage in Components
```jsx
<Box sx={{
  display: 'block',      /* Default */
  md: { display: 'grid' } /* Medium+ */
}}/>

<Grid item xs={12} md={6}>
  {/* Full width on mobile, half on tablet+ */}
</Grid>
```

---

## 🎨 Shadows

### Elevation Levels
```css
/* Subtle */
0 1px 3px 0 rgba(0, 0, 0, 0.1),
0 1px 2px 0 rgba(0, 0, 0, 0.06)

/* Medium */
0 4px 6px -1px rgba(0, 0, 0, 0.1),
0 2px 4px -1px rgba(0, 0, 0, 0.06)

/* Strong */
0 10px 15px -3px rgba(0, 0, 0, 0.1),
0 4px 6px -2px rgba(0, 0, 0, 0.05)

/* Extra Strong */
0 20px 25px -5px rgba(0, 0, 0, 0.1),
0 10px 10px -5px rgba(0, 0, 0, 0.04)
```

---

## 🎯 Border Radius

```css
2px    /* Minimal */
4px    /* Small inputs */
8px    /* Buttons, small cards */
12px   /* Cards, large elements */
16px   /* Chips, badges */
50%    /* Circles, avatars */
```

---

## 📊 Scrollbar Styling

```css
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f5f9;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
```

---

## 🎨 States & Interactions

### Hover States
```css
/* Button */
background-color: lighter shade
box-shadow: larger shadow
transform: translateY(-2px)

/* Card */
box-shadow: 0 20px 25px...
transform: translateY(-4px)

/* Text */
color: darker shade
```

### Focus States
```css
/* Input focused */
outline: 2px solid #6366f1;
outline-offset: 2px;

/* Button focused */
box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
```

### Disabled States
```css
opacity: 0.5;
cursor: not-allowed;
pointer-events: none;
```

---

## 🌓 Dark Mode Considerations

For future dark mode implementation:
```css
/* Dark background */
#1e293b

/* Dark surface */
#0f172a

/* Dark text */
#f1f5f9

/* Dark primary */
#818cf8
```

---

## 🚀 Performance Optimization

### CSS Best Practices
```css
/* Avoid */
box-shadow: 0 0 10px rgba(0,0,0,0.2); /* Complex shadow */
transform: scale(1); /* Unnecessary transform */

/* Use */
will-change: transform; /* Hint to browser */
contain: layout;        /* Limit layout recalc */
```

### GPU Acceleration
```css
/* Triggers GPU */
transform: translateZ(0);
transform: translate3d(0, 0, 0);
```

---

## 🎯 Accessibility Features

### Color Contrast
```css
/* Text on Primary */
color: white;      /* Contrast ratio: 4.5:1+ */

/* Text on Light Background */
color: #1e293b;    /* Contrast ratio: 7:1+ */
```

### Focus Indicators
```css
outline: 2px solid #6366f1;
outline-offset: 2px;
```

### Touch Targets
```css
min-height: 44px;  /* Touch target minimum */
padding: 12px;
```

---

## 📝 CSS-in-JS (Emotion) Syntax

### Box Model
```jsx
sx={{
  p: 2,           /* padding */
  m: 1,           /* margin */
  mt: 2,          /* margin-top */
  mb: 2,          /* margin-bottom */
  ml: 'auto',     /* margin-left */
  mr: 'auto',     /* margin-right */
  mx: 'auto',     /* margin horizontal */
  my: 2,          /* margin vertical */
}}/>
```

### Display & Layout
```jsx
sx={{
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  alignItems: 'center',
  justifyContent: 'space-between',
}}/>
```

### Responsive
```jsx
sx={{
  p: 1,                    /* Mobile: small padding */
  md: { p: 3 },           /* Tablet+: larger padding */
  bgcolor: 'primary.main',
}}/>
```

---

## 🔍 CSS Debugging Tips

### In Browser DevTools
```javascript
/* Check computed styles */
window.getComputedStyle(element)

/* Check theme */
theme.palette.primary.main

/* Check breakpoints */
theme.breakpoints.values
```

---

**Your SmartHealth app now has production-grade styling! 🎉**
