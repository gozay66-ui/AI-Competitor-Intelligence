# Findings

## Dual Sidebar Issue
The Dashboard page (/) has its OWN sidebar (built into Dashboard.tsx) AND it's wrapped in ResearchLayout which ALSO has a sidebar. This creates a double sidebar on the home page.

## Solution
The Dashboard.tsx page should NOT have its own sidebar when wrapped in ResearchLayout.
Two options:
1. Remove the sidebar from Dashboard.tsx and let ResearchLayout handle it
2. Don't wrap Dashboard in ResearchLayout

Best approach: Option 1 - Simplify Dashboard.tsx to only show the main content (no sidebar), since ResearchLayout provides the sidebar for ALL pages.

## Sub-pages Status
All sub-pages (target-market, event-types, artist-lineup, peak-hours, top-sales, intelligence) now correctly show the ResearchLayout sidebar. They show "No competitor selected" because no competitor exists in the DB yet. This is correct behavior.
