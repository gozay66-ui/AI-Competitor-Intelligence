# Competitor Research Dashboard - TODO

## Database & Backend
- [x] Design and implement database schema (competitors, research categories, data entries, source references)
- [x] Create database migration and apply SQL
- [x] Build tRPC routers: competitors CRUD, target_market, event_types, artist_lineup, peak_hours, top_sales, intelligence summary
- [x] Write backend tests

## Frontend - Core Layout
- [x] Cyberpunk theme: dark background, neon pink + electric cyan, HUD-style elements
- [x] Dashboard layout with sidebar navigation
- [x] Competitor management (add/edit/delete/switch) in sidebar

## Frontend - Research Categories
- [x] Target Market page: demographic breakdown with IG/GMaps source links and comment quotes
- [x] High-Traffic Event Types page: event categories ranked by engagement, with source posts
- [x] Artist Lineup Impact page: artist table with engagement metrics and linked IG posts
- [x] Peak Days & Hours page: heatmap/bar chart showing traffic patterns with source references
- [x] Top Sales Data page: highest-performing periods/events by revenue with linked sources
- [x] Source References Panel: per-data-point source URL + quoted comment display

## Frontend - AI Intelligence
- [x] LLM-powered intelligence summary generating strategic insights from all 5 categories
- [x] Recommendations section with actionable insights

## Polish & Testing
- [x] Responsive design verification
- [x] Unit tests for all tRPC procedures
- [x] Final screenshot verification
## Gap Fixes
- [ ] Implement competitor edit UI in sidebar (currently only add/delete/switch)
- [ ] Add dedicated Recommendations section in Intelligence page with structured display
