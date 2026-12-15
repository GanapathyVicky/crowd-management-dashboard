Crowd Management System – Problem Statement
1. Introduction
Many public venues such as malls, offices, and campuses need to monitor live crowd occupancy, understand visitor behavior, and proactively manage safety and comfort. Existing systems often provide camera feeds and raw counts but lack an integrated, user-friendly view that combines live occupancy, historical trends, demographics, and individual entry/exit details.
The Crowd Management System aims to provide a unified interface for stakeholders to view live and historical crowd analytics. The designs represent the core user experience, including login, dashboard and crowd entries visibility.
2. Problem Statement
Stakeholders need a single application that presents live occupancy, footfall, dwell time, and demographic insights in real time. They also require the ability to inspect entry and exit events for operational audit, monitoring, and decision-making.
Currently this information is dispersed across multiple systems, making it difficult to answer critical business questions such as: 
•	How crowded is the venue right now?
•	Is today busier than yesterday?
•	What is the average dwell time?
•	Which visitors are still inside the venue?
3. Objectives
This project’s goal is to design and build a Crowd Management System that consumes well-structured APIs from the backend and displays the information through the login screen, dashboard, and crowd entries pages.
●	Provide a secure, dedicated login experience for each tenant/partner.
●	Display live occupancy, today’s footfall, and average dwell time with comparison indicators.
●	Visualize occupancy changes over time on a time-series chart.
●	Display demographics, breakdowns, and trends over time.
●	Present paginated entry/exit records with dwell time per visitor.
●	Backend-provided APIs will serve data — UI should not rely on any external system logic.
4. Scope Overview
This document defines the product UX requirements and backend API expectations for the following screens:
●	Login screen
●	Overview dashboard (occupancy + demographics + trends)
●	Crowd Entries page (visitor entry/exit table)
Note: “Backend implementation, storage, and API URLs are outside the scope of this document and will be provided by the backend team.”

5. Detailed Screens & Requirements
5.1 Login Screen – “Welcome to the Crowd Management System”
The login screen displays the product branding and login card. After authentication, the user is redirected to the Overview dashboard.
5.1.1 Functional Requirements
●	Email / login ID input
●	Password input with masked text and visibility toggle
●	Successful authentication redirects user to dashboard
●	Failed authentication displays inline error
5.1.2 API Placeholders
●	POST Authentication: https://hiring-dev.internal.kloudspot.com/api/auth/login
5.2 Overview Dashboard – Occupancy & Demographics
5.2.1 Summary
●	Live Occupancy
●	Today's Footfall
●	Average Dwell Time
5.2.2 Time-Series Visualizations
●	Occupancy timeline chart 
●	Demographics timeline chart (Male vs Female over time)
5.2.3 Dashboard API Placeholders
●	POST Average Dwell Time: https://hiring-dev.internal.kloudspot.com/api/analytics/dwell

●	POST  Today’s Footfall: https://hiring-dev.internal.kloudspot.com/api/analytics/footfall

●	POST  Overall Occupancy Timeseries Chart: https://hiring-dev.internal.kloudspot.com/api/analytics/occupancy

●	POST Demographics  PIE Chart/Timeseries Chart: https://hiring-dev.internal.kloudspot.com/api/analytics/demographics

5.3 Crowd Entries Page – Visit-Level Records
●	Visitor name
●	Gender
●	Entry time
●	Exit time
●	Dwell time
●	Pagination controls
5.3.1 API Placeholder
●	POST Entries (Paginated): https://hiring-dev.internal.kloudspot.com/api/analytics/entry-exit

6. Alerts and Live Occupancy
The system exposes real-time updates through Socket.IO to ensure the frontend always reflects ments, zone activity, and live occupancy changes without relying on repeated API polling.
•	Alert Event :The alert event is triggered whenever an entry or exit occurs in a specific zone and site. It carries details such as the action type (entry/exit), the affected zone, the site, and the severity level. This helps the frontend visualize important movement activity and highlight areas that may require operator attention.
•	Live Occupancy: The live occupancy event provides up-to-date occupancy counts for a zone or floor. This enables the dashboard to display live presence levels and update charts or indicators in real time whenever population numbers change.
 




7. Data Dependency Clarification
The UI depends solely on backend-provided APIs for all occupancy, footfall, dwell time, demographic and entry/exit data. The UI must remain independent of how this data is sourced, processed, or generated inside the backend.
●	Backend ensures correctness and freshness of metrics.
●	UI refresh logic must not depend on internal backend mechanisms.
●	The API response structure must remain consistent.
8. Non-Functional Requirements
8.1 Performance
●	Dashboard should load within ~2-5 seconds under normal conditions.
●	Crowd Entries table should support pagination for performance.
8.2 Security
●	All protected pages require authentication.
●	Credentials/tokens must never be logged or exposed.
8.3 UX & Accessibility
●	UI must scale gracefully across standard desktop viewports.
●	Minimal steps to reach key insights (low cognitive load).
9. Out of Scope
●	Pixel-perfect styling not specified in this document.
●	Hardware/camera integration and analytics model logic.
●	Database schema and backend architecture.
●	Backend job scheduling and data refresh mechanisms.


10. Success Criteria
The Crowd Management System is considered successful when a user can log in, view live and historical occupancy, understand demographic distribution, and inspect individual entry/exit records through the provided APIs without depending on backend implementation details.




For any additional clarification regarding request and response formats, parameters, pagination rules, or data structures, please refer to the Swagger documentation. It serves as the complete and authoritative source of truth for all APIs used by the Crowd Management System. Every metric displayed in the dashboard and every entry shown in the records table is derived strictly from the endpoints defined there. If any functionality or field appears unclear during implementation, the Swagger specification should be consulted first, as it contains the most up-to-date and detailed overview of the backend contract.

Swagger Docs


Kindly access the design prototype using the Figma link provided below. Please review the Comments section in Figma for all associated cURL instructions.

UI Prototype


IMPORTANT
Once development is complete, the frontend can be deployed on any hosting provider of your choice, such as Netlify, Vercel, Render, GitHub Pages, Heroku, or any standard web server capable of serving static assets.








Free platforms to host a frontend (no credit card required)
You can choose any of these depending on type of project:
Platform	Notes
Netlify	Fast, easiest for React / Angular / Vue builds, drag-drop deploy
Vercel	Best for Next.js but supports any SPA, auto SSL & CDN
GitHub Pages	100% free but no backend routing rules unless configured
Render (static site plans)	Good uptime & free tier, simple configuration
Surge	Very lightweight one-command deploy
Firebase Hosting (free tier)	Production-grade; supports static sites + rewrites








