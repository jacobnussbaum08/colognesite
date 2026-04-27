# Scentwise

A clean, mobile-first fragrance discovery site focused on one question: should you buy this?

## What is in this first version

- Home page with search, quick categories, featured picks, trending picks, dupes, and quiz CTA
- Explore page with buyer-friendly filters
- Fragrance detail page with buy score, seasonal fit, simple smell tags, dupes, and retailer cards
- Dupe comparison page for original vs cheaper alternative
- Quiz flow with top 5 recommendations and simple reasons
- Best-list templates for school, summer, date night, cheap, luxury, dupes, everyday, and compliment picks
- Mock data for 12 fragrances

## Project structure

- `src/data/fragrances.js`: mock fragrance data model
- `src/services/fragranceRepository.js`: future backend swap point
- `src/components.jsx`: reusable UI components
- `src/pages.jsx`: page-level views
- `src/App.jsx`: app shell and simple client-side routing

## Run locally

1. Install dependencies: `npm install`
2. Start the app: `npm run dev`
3. Build for production: `npm run build`

## Future backend direction

The UI already reads through a repository layer so it can later be switched to:

- a real database
- user reviews
- affiliate links
- fragrance submissions
- admin dashboard tools
- price tracking
- AI recommendations
