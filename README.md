# Property Documentation & Registration Portfolio Website

A responsive, static portfolio website for an Indian property documentation and registration professional, built with semantic HTML, modular CSS, and vanilla JavaScript.

## Project Structure

- `index.html` — Semantic page structure with clearly marked `[Editable Placeholder]` fields
- `css/styles.css` — Responsive design system using Deep Navy (`#14283F`), Muted Gold (`#B99A62`), Off-White (`#F8F7F3`), Charcoal (`#252B32`), and White (`#FFFFFF`)
- `js/config.js` — Single-file configuration for updating practitioner details, contact info, WhatsApp number, and optional form endpoint
- `js/main.js` — Sticky header, accessible mobile drawer, active navigation tracking, lightweight scroll reveals, and enquiry form validation
- `assets/favicon.svg` — Monogram SVG favicon
- `assets/images/` — Editorial photography (`hero-documentation.jpg` and `digital-workflow.jpg`)

## Customizing Placeholders

You can replace placeholders in **two ways**:

1. **Quick global fields via `js/config.js`**:
   Open `js/config.js` and fill in `fullName`, `monogram`, `designation`, `experienceYears`, `locationSummary`, `phone`, `whatsappNumber`, `email`, `address`, and `hours`. Any non-empty value automatically updates across the header, hero, about card, contact card, WhatsApp button, and footer.
2. **Direct HTML editing in `index.html`**:
   Update the Experience Timeline entries (`#experience`), About copy (`#about`), and any bracketed `[Placeholder]` text directly inside `index.html`.
3. **Connecting the Enquiry Form**:
   By default, the enquiry form validates inputs and provides a pre-filled `mailto:` draft link. To submit directly to a service such as Formspree or Web3Forms, set `formEndpoint` in `js/config.js`.
