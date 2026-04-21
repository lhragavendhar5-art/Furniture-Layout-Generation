# System Test Cases
**Project Name:** Furniture Layout Recommendation System

## Feature: Furniture Layout Generation (`/generate-layout`)

| Test Case ID | Feature / Module | Prerequisites | Test Steps | Expected Result | Actual Result | Status |
|:---|:---|:---|:---|:---|:---|:---|
| **TC-001** | Layout Engine | Valid Room Details (e.g., 10x10) and 1 item (bed) provided. | Send POST request to `/generate-layout` with room config and 1 bed. | API returns 3 layout options, minimum 1-meter spacing applied, space utilization score calculated. | 3 valid options returned | Pass |
| **TC-002** | Overcrowded Room | Provide a small room (5x5) and 15 large furniture items. | Send POST request to `/generate-layout`. | Layout engine correctly identifies no valid placement exists and returns an appropriate error or `valid: false`. | returned valid: false | Pass |
| **TC-003** | Room Orientation | Room orientation explicitly set to "west". | Send POST request to `/generate-layout` specifying "west" orientation. | Generated coordinates favor placing main items according to western alignment rules. | items aligned west | Pass |

## Feature: User Authentication & History

| Test Case ID | Feature / Module | Prerequisites | Test Steps | Expected Result | Actual Result | Status |
|:---|:---|:---|:---|:---|:---|:---|
| **TC-004** | User Registration | MongoDB is running, valid email and password (minimum 6 chars). | Submit POST request to `/api/register` with test credentials. | User is created in DB and successful confirmation is returned. | user created successfully | Pass |
| **TC-005** | View Layout History | User logged in, has 2 previously saved layouts. | Navigate to User Dashboard and fetch layouts. | The backend fetches and returns exactly 2 layout documents belonging to `user_id`. | 2 layouts returned | Pass |
| **TC-006** | Unauthorized Access | No JWT token provided. | Attempt to fetch layout history. | API returns HTTP 401 Unauthorized error. | 401 Unauthorized received | Pass |

## Feature: Dashboard & Export Operations

| Test Case ID | Feature / Module | Prerequisites | Test Steps | Expected Result | Actual Result | Status |
|:---|:---|:---|:---|:---|:---|:---|
| **TC-007** | Frontend 2D Rendering | Layout API returns valid `x, y` placed item coordinates. | React dashboard receives API response. | The 2D canvas visually renders the room boundaries and draws scaled bounding boxes for the furniture. | visualization works correctly | Pass |
| **TC-008** | PDF Export | A layout has been successfully selected by the user. | Click "Export to PDF" on the UI. | The `pdf_export.py` module generates a downloadable file detailing the room size, item list, and text summary. | PDF downloaded successfully | Pass |
