# Sunzohor Store Operations Directive

## Purpose
SOP for managing Sunzohor's ecommerce platform — product catalog, inventory, customer orders, and content updates.

## Product Catalog Management

### Adding New Products
1. Open `assets/js/products.js`
2. Add a new product object to the `PRODUCTS` array following the schema:
   ```js
   {
     id:            'cat-NNN',          // Unique: 'car-013', 'baby-013', etc.
     category:      'car' | 'baby',
     name:          'Full Product Name',
     shortName:     'Short Name',
     price:         USD_NUMBER,
     originalPrice: USD_NUMBER | null,  // null if no discount
     rating:        NUMBER,             // 0.0–5.0
     reviews:       NUMBER,             // Total review count
     badge:         'viral'|'hot'|'new'|'sale'|null,
     badgeText:     'Badge Label',
     inStock:       true | false,
     quantity:      NUMBER,
     description:   'Full product description...',
     features:      ['Feature 1', ...],  // 4–6 bullet points
     tags:          ['tag1', 'tag2'],
     emoji:         '🚗',               // Representative emoji
     color:         '#hex',             // Brand accent color
   }
   ```
3. Save and test locally (open index.html in browser)

### Removing / Disabling Products
- Set `inStock: false` to disable (still shows, marked out of stock)
- Remove from array entirely to hide from all pages

---

## Page Inventory

| Page | File | Description |
|------|------|-------------|
| Homepage | `index.html` | Hero, featured products, categories |
| Shop | `shop.html` | All products with filters |
| Product Detail | `product.html` | Single product via `?id=car-001` |
| Cart | `cart.html` | Cart management |
| Checkout | `checkout.html` | Checkout + order submission |
| About | `about.html` | Company story, team |
| Contact | `contact.html` | Contact form, FAQ, policies |

---

## File Structure

```
sunzohor/
├── index.html
├── shop.html
├── product.html
├── cart.html
├── checkout.html
├── about.html
├── contact.html
├── AGENTS.md  ← This file
├── GEMINI.md  ← Mirror
├── CLAUDE.md  ← Mirror
├── assets/
│   ├── css/
│   │   ├── main.css       ← Design system tokens & utilities
│   │   ├── components.css ← Reusable components
│   │   └── pages.css      ← Page-specific styles
│   ├── js/
│   │   ├── products.js    ← Product catalog (DATA LAYER)
│   │   ├── store.js       ← Cart & wishlist state (STORE LAYER)
│   │   ├── ui.js          ← UI rendering & events (VIEW LAYER)
│   │   └── main.js        ← Bootstrap (INIT LAYER)
│   └── images/            ← Product and hero images
├── directives/            ← SOPs (AGENTS.md Layer 1)
│   └── store_operations.md
└── execution/             ← Scripts (AGENTS.md Layer 3)
```

---

## Promo Codes

Managed in `assets/js/ui.js` → `handlePromoCode()` function.

| Code | Type | Value | Description |
|------|------|-------|-------------|
| JUBA10 | percent | 10% | General 10% off |
| WELCOME | flat | $5 | New customer welcome |
| BABY20 | percent | 20% | Baby products 20% off |

To add a new code, edit the `CODES` object in `ui.js`.

---

## Design System

CSS variables defined in `assets/css/main.css` `:root {}`.

- **Primary color**: `--clr-primary: #7c3aed` (electric violet)
- **Accent color**: `--clr-accent: #f59e0b` (amber)
- **Car category**: `--clr-car: #0ea5e9` (electric blue)
- **Baby category**: `--clr-baby: #ec4899` (rose pink)

---

## Business Info (Update when changed)

- **Store name**: Sunzohor
- **Location**: Juba, Central Equatoria, South Sudan 🇸🇸
- **Phone**: +211 920 000 000
- **Email**: hello@sunzohor.com
- **WhatsApp**: +211 920 000 000
- **Business hours**: Mon–Sat, 8am–8pm (EAT)
- **Delivery**: Same-day in Juba (orders before 2pm), 3-7 days other states
- **Free delivery threshold**: $50+

---

## Self-Annealing Notes

- If product card images break → ensure `emoji` field is set; cards use emoji as primary display
- If cart doesn't persist → check browser localStorage is enabled; no incognito mode issues
- If filters don't work → check URL params `?cat=`, `?q=`, `?filter=` are correctly passed
- If mobile nav overlaps content → verify `--navbar-h` CSS variable matches actual navbar height
