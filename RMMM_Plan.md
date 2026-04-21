# Risk Mitigation, Monitoring, and Management (RMMM) Plan

**Project Name:** Furniture Layout Recommendation System  
**Prepared By:** Team  
**Version:** 1.0  

---

## Section 1: Technical Risks

| Risk ID | Risk Description | Probability | Impact | Mitigation Strategy | Monitoring Strategy | Management Strategy |
|:---:|:---|:---:|:---:|:---|:---|:---|
| **TR-01** | **Algorithm Timeout:** The layout engine takes too long to generate configurations when the user adds too many large furniture items in a complex room shape. | High | Critical | Restrict maximum furniture items per request to 20. Set a hard execution timeout of 5 seconds in the FastAPI endpoint. | Monitor `/generate-layout` endpoint response time via API logs. Alert if response exceeds 3 seconds. | On timeout, return a fallback simple grid-based layout and prompt user to reduce furniture quantity. |
| **TR-02** | **Furniture Bounding Box Overlaps:** Furniture items are placed with overlapping coordinates, violating the 1-meter spacing rule due to incorrect math in the layout engine. | Medium | Critical | Implement strict AABB (Axis-Aligned Bounding Box) collision detection in `layout_engine.py` before confirming any placement. | Log the `valid: bool` field for every generated layout. Alert if more than 30% of layouts are flagged invalid. | Reject and discard any layout permutation that fails collision checks. Return only valid options to the user. |
| **TR-03** | **PDF Export Failure:** The `pdf_export.py` module fails to generate a downloadable PDF due to missing fonts, corrupt layout data, or memory issues on the server. | Low | Moderate | Validate layout data schema before passing it to the PDF module. Bundle required fonts in the project directory. | Track PDF export success/failure rates at the `/export` API endpoint. | If export fails, display a fallback JSON text summary of the layout on the frontend for the user to copy. |
| **TR-04** | **React Canvas Rendering Errors:** The 2D canvas in the frontend incorrectly renders overlapping furniture boxes or misaligned walls due to coordinate unit mismatch (pixels vs feet). | Medium | Moderate | Define a single conversion constant (e.g., 1 foot = 20px) used consistently throughout the React canvas rendering logic. Write unit tests for each furniture type's render output. | Perform visual regression testing on the canvas after each frontend update. | Rollback the frontend to the previous stable version while the scaling bug is isolated and fixed. |

---

## Section 2: Operational & Project Risks

| Risk ID | Risk Description | Probability | Impact | Mitigation Strategy | Monitoring Strategy | Management Strategy |
|:---:|:---|:---:|:---:|:---|:---|:---|
| **OP-01** | **MongoDB Connection Failure:** Database connection timeouts or sudden MongoDB crashes cause the user's saved layout history to become inaccessible. | Low | Critical | Configure MongoDB connection pooling with a minimum of 5 persistent connections. Use `try/except` in all database calls to handle failures gracefully. | Monitor MongoDB server health using uptime checks every 5 minutes. Log failed DB operations. | If MongoDB is unreachable, serve the user a cached version of their last known layouts from the browser's `localStorage`. |
| **OP-02** | **CORS Errors in Production:** After deployment, the React frontend (served on a different port/domain) is blocked by CORS policies from reaching the FastAPI backend. | Medium | High | Load the list of allowed CORS origins dynamically from the `.env` file (`cors_origins` setting in `config.py`), not hardcoded. | Run automated API call tests immediately after every production deployment. Monitor browser console errors reported by users. | Hotfix the `.env` file to include the correct deployed frontend domain and restart the FastAPI server. |
| **OP-03** | **JWT Token Expiry Disrupting Sessions:** Users are silently logged out mid-session when the JWT token expires, losing unsaved layout data. | Medium | Moderate | Implement a token refresh mechanism on the frontend. Set a sufficiently long expiry (e.g., 24 hours) for convenience during demo/presentations. | Track `HTTP 401 Unauthorized` errors in the API access logs. | Prompt the user to re-login and restore the last layout state from MongoDB automatically. |

---

## Section 3: Security Risks

| Risk ID | Risk Description | Probability | Impact | Mitigation Strategy | Monitoring Strategy | Management Strategy |
|:---:|:---|:---:|:---:|:---|:---|:---|
| **SR-01** | **Unauthorized Layout Access:** A logged-in user accesses another user's private saved furniture layouts by manipulating the layout ID in the API request. | Low | Critical | Strictly validate on the backend that the `user_id` field in the JWT token matches the `user_id` owner of the requested layout document in MongoDB before returning it. | Monitor for `HTTP 403 Forbidden` responses and log any mismatched user_id attempts. | Immediately revoke the JWT token of the offending user, audit all their access logs, and patch the authorization check. |
| **SR-02** | **Denial of Service (DoS) on Layout API:** A malicious actor floods the computationally expensive `/generate-layout` endpoint with requests, causing server overload and crashing the service for legitimate users. | Medium | High | Implement API rate limiting (e.g., max 10 requests per minute per IP) using a FastAPI middleware. | Monitor traffic volume spikes on the `/generate-layout` route. Alert if a single IP exceeds 10 requests/minute. | Block the offending IP at the server level and temporarily scale up backend compute resources. |
| **SR-03** | **User Data Breach:** MongoDB user collection (containing emails and hashed passwords) is exposed due to a misconfigured database access policy. | Low | Critical | Never store plaintext passwords — always use `bcrypt` hashing. Restrict MongoDB network access to only the application server IP. | Regularly audit MongoDB user access permissions and roles. | Immediately take the database offline, invalidate all user sessions, notify all affected users, and patch the misconfiguration. |
