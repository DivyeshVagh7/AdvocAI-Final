# Non-Functional Requirement (NFR) Testing Guide for AdvocAI

This guide outlines strategies and tools to test the non-functional requirements of the AdvocAI project, ensuring the system is performant, secure, reliable, and usable.

## 1. Performance Testing

**Goal:** Ensure the system handles expected load and responds quickly.

### A. Load Testing (Backend)
Simulate multiple concurrent users to test API throughput and latency.

*   **Tool:** [Locust](https://locust.io/) (Python-based, easy to integrate).
*   **Setup:**
    1.  Install Locust: `pip install locust`
    2.  Create a `locustfile.py` in the root directory:

```python
from locust import HttpUser, task, between

class AdvocAIUser(HttpUser):
    wait_time = between(1, 5)

    def on_start(self):
        # Log in to get JWT token
        response = self.client.post("/api/auth/login/", json={
            "email": "test@example.com",
            "password": "password123"
        })
        if response.status_code == 200:
            self.token = response.json()['tokens']['access']
            self.headers = {'Authorization': f'Bearer {self.token}'}
        else:
            self.token = None

    @task(3)
    def view_lawyers(self):
        self.client.get("/api/lawyers/", headers=self.headers)

    @task(1)
    def view_dashboard(self):
        if self.token:
            self.client.get("/api/lawyers/dashboard/", headers=self.headers)
```

*   **Execution:** Run `locust -f locustfile.py` and open `http://localhost:8089` to start the test.

### B. Frontend Performance
Measure page load times and rendering performance.

*   **Tool:** Google Chrome DevTools (Lighthouse).
*   **Method:**
    1.  Open Chrome DevTools (F12).
    2.  Go to the **Lighthouse** tab.
    3.  Select "Performance" and "Desktop" (or Mobile).
    4.  Click "Analyze page load".
*   **Metrics to Watch:**
    *   **First Contentful Paint (FCP):** Should be < 1.8s.
    *   **Largest Contentful Paint (LCP):** Should be < 2.5s.
    *   **Cumulative Layout Shift (CLS):** Should be < 0.1.

## 2. Security Testing

**Goal:** Identify vulnerabilities and ensure data protection.

### A. Dependency Vulnerability Scanning
Check for known vulnerabilities in Python and Node.js dependencies.

*   **Backend (Python):**
    *   **Tool:** `safety`
    *   **Command:** `pip install safety && safety check`
*   **Frontend (Node.js):**
    *   **Command:** `npm audit` (Run in `frontend/` directory)

### B. Dynamic Application Security Testing (DAST)
Scan the running application for common vulnerabilities (SQL/NoSQL injection, XSS).

*   **Tool:** [OWASP ZAP](https://www.zaproxy.org/) (Free & Open Source).
*   **Method:**
    1.  Start your Django and React servers.
    2.  Open OWASP ZAP.
    3.  Run an "Automated Scan" against `http://localhost:5173` (Frontend) and `http://localhost:8000` (Backend).
    4.  **Note:** Be careful with "Spidering" causing excessive database writes.

### C. Authentication & Authorization
Manual verification of access controls.

*   **Test Cases:**
    *   Try accessing `/api/lawyers/dashboard/` without a token (Should return 401/403).
    *   Try accessing Admin-only endpoints (e.g., `/api/lawyers/verify/`) as a regular user (Should return 403).
    *   Verify that JWT tokens expire and refresh tokens work.

## 3. Usability & Accessibility Testing

**Goal:** Ensure the application is easy to use and accessible to all users.

### A. Accessibility (a11y)
Check compliance with WCAG standards.

*   **Tool:** Lighthouse (Accessibility category) or [axe DevTools](https://www.deque.com/axe/devtools/).
*   **Checks:**
    *   Color contrast ratios.
    *   Alt text for images (especially signatures).
    *   Keyboard navigation support.

### B. Responsiveness
Verify the UI on different screen sizes.

*   **Method:**
    *   Use Chrome DevTools "Device Toolbar" (Ctrl+Shift+M).
    *   Test on: Mobile (375px), Tablet (768px), and Desktop (1440px).
    *   **Focus Areas:** Chat interface on mobile, Navbar collapsing, Document editor width.

## 4. Reliability & Error Handling

**Goal:** Ensure the system recovers gracefully from failures.

### A. API Failure Handling
Simulate external API failures (e.g., Gemini AI).

*   **Method:**
    1.  Temporarily change the `GEMINI_API_KEY` in `.env` to an invalid value.
    2.  Try generating a document.
    3.  **Expected Result:** The frontend should show a user-friendly error message ("AI service unavailable"), not a raw 500 stack trace or crash.

### B. Database Connectivity
Simulate database downtime.

*   **Method:**
    1.  Stop the MongoDB service.
    2.  Try logging in or fetching data.
    3.  **Expected Result:** The backend should handle the connection error gracefully (log the error) and return a 503 Service Unavailable or 500 Internal Server Error with a clean message.

## 5. Scalability Testing (Database)

**Goal:** Ensure MongoDB performs well with growing data.

*   **Method:**
    *   Write a script to populate the database with dummy data (e.g., 10,000 users, 50,000 chat messages).
    *   Measure query times for endpoints like `/api/chat/conversations/`.
    *   **Optimization:** If queries are slow, check MongoDB indexes (`db.collection.getIndexes()`). Ensure indexes exist on frequently queried fields like `user_id`, `email`, and `created_at`.

## Summary Checklist

| Category | Test | Tool/Method | Status |
| :--- | :--- | :--- | :--- |
| **Performance** | Backend Load Test | Locust | [ ] |
| | Frontend Metrics | Lighthouse | [ ] |
| **Security** | Dependency Scan | `safety`, `npm audit` | [ ] |
| | Vulnerability Scan | OWASP ZAP | [ ] |
| | Auth/RBAC Checks | Manual/Postman | [ ] |
| **Usability** | Accessibility | Lighthouse/Axe | [ ] |
| | Mobile Responsiveness | DevTools | [ ] |
| **Reliability** | AI API Failure | Manual Config | [ ] |
| | DB Disconnect | Manual Stop | [ ] |
