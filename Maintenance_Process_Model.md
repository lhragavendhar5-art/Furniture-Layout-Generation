# Maintenance Process Model Presentation
**Project Name:** Furniture Layout Recommendation System

*(This document outlines the content for the 5-6 slides required for your presentation about maintaining the software post-release.)*

---

## Slide 1: Title Slide
**Title:** System Maintenance & Evolution Strategy
**Subtitle:** Furniture Layout Recommendation System
**Selected Maintenance Model:** Iterative Enhancement Model
**Why this model?:** Our project relies heavily on an algorithmic layout engine. The best way to improve this algorithm is iteratively—deploying the initial version, gathering user feedback on the layouts generated, tweaking the spacing/scoring rules, and releasing improved versions.

---

## Slide 2: Types of Maintenance Required
*Categorizing how our system will be maintained post-deployment.*

*   **Corrective Maintenance (~25%):** Fixing unexpected math bugs in the layout generation coordinates, resolving MongoDB connection drops, or resolving UI rendering glitches on different screen sizes.
*   **Adaptive Maintenance (~20%):** Updating the FastAPI and React application to comply with new browser security policies, or migrating to a managed cloud database.
*   **Perfective Maintenance (~45%):** Enhancing the core algorithm to support non-rectangular rooms (e.g., L-shaped rooms), adding 3D export support, or adding more predefined furniture types.
*   **Preventive Maintenance (~10%):** Refactoring the layout engine code for faster processing speed and ensuring database indexes remain optimized as user history grows.

---

## Slide 3: Algorithm Tuning Strategy
*How we prevent stagnant recommendations and improve logic.*

*   **User Feedback Loop:** Users can rate the generated layout (Thumbs up/down). Low-rated layouts are securely logged for developer review.
*   **Engine Refinement:** Monthly reviews of the algorithm's decisions. For example, if users consistently rotate the generated beds, we tweak the orientation tie-breakers in the engine.
*   **A/B Testing:** Deploying updated layout engines and comparing their user acceptance rate against the previous engine logic.

---

## Slide 4: Database & Infrastructure Maintenance
*Ensuring data integrity and high availability.*

*   **MongoDB Maintenance:** Scheduled weekly indexing updates on the `users` and `layouts` collections to prevent slow queries on the dashboard.
*   **Automated Backups:** Daily automated backups of user profiles and saved floor plans to cloud storage.
*   **Dependency Management:** Regularly checking `requirements.txt` and `package.json` for security vulnerabilities using automated vulnerability scanners (e.g., `npm audit`, `pip-audit`).

---

## Slide 5: Continuous Monitoring & Issue Resolution
*How we track system health in real-time.*

*   **API Performance Tracking:** Monitoring the `/generate-layout` endpoint latency ensuring it stays under 2 seconds.
*   **Error Logging:** Utilizing backend logging (Python `logging` module) to capture internal server errors and algorithm failures.
*   **Issue Resolution Workflow:**
    1.  Error logged / User reports an overlapping furniture issue.
    2.  Developer reproduces the room dimensions and furniture config locally.
    3.  Layout engine constraints are updated and tested.
    4.  Patch is deployed to the production server.
