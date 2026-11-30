# Team Meeting Scheduler

A lightweight, responsive web application designed to coordinate team meeting times without external scheduling tools or server infrastructure. Team members can select their available days and add single or multiple non-contiguous time slots per day, while organizers get an automated analytics dashboard to identify the optimal meeting time.

## Key Features

- **Flexible Time Selection:** Supports selecting multiple days of the week with one or more time ranges per day (9:00 AM – 9:00 PM in 30-minute intervals).
- **Automatic Response Updates:** Resubmitting with the same name automatically updates the existing record in Google Sheets instead of creating duplicates.
- **Automated Results & Analytics Dashboard (`?results`):**
  - Highlights the **Most Likely Meeting Time** and **Most Available Day**.
  - Color-coded availability indicators (High: 80%+, Medium: 50–79%, Low: <50%).
  - Daily availability progress bars and detailed member responses.
- **Zero-Backend Architecture:** Powered by vanilla HTML, CSS, and JavaScript connected directly to Google Sheets via Google Apps Script.
- **Mobile-First Design:** Clean, minimal, RTL Arabic interface optimized for both mobile touchscreens and desktop browsers.

## Project Structure

```text
team-meeting-scheduler/
├── index.html          # Main entry point (Form & Results views)
├── README.md           # Project documentation
├── css/
│   └── style.css       # Responsive styling and color-coded dashboard UI
├── js/
│   ├── config.js       # Apps Script endpoint, days, and time-slot generator
│   ├── form.js         # Dynamic day/slot selection and form submission
│   └── results.js      # Overlap calculation, statistics, and dashboard rendering
└── apps-script/
    └── Code.gs         # Google Apps Script backend (GET/POST handlers)
```
    ---

$$\color{#2563EB}\Huge\textbf{Developed by Yaseen Shreiqi}$$

<p align="center">
  <a href="https://t.me/yaseenshreiqi">
    <img src="https://img.shields.io/badge/Telegram-@yaseenshreiqi-26A5E4?style=for-the-badge&logo=telegram&logoColor=white" alt="Telegram" />
  </a>
</p>
