# Finora — Smart Expense Tracker

A responsive personal finance dashboard built with HTML5, CSS3 and vanilla JavaScript.

## Features
- Income and expense tracking with add, edit and delete operations
- Dashboard totals and savings-rate calculation
- Spending breakdown and cash-flow charts using Chart.js
- Monthly budget with progress and spending alerts
- Searchable month selection
- CSV export
- Light and dark appearance
- LocalStorage persistence
- Responsive layout for desktop, tablet and mobile
- Sample transactions on first launch

## Run locally
1. Download and extract the project.
2. Open the `smart-expense-tracker` folder in VS Code.
3. Install the **Live Server** extension.
4. Right-click `index.html` and choose **Open with Live Server**.

You can also open `index.html` directly in a modern browser. Internet access is required for the Google Fonts, Lucide icons and Chart.js CDN resources.

## Project structure
```text
smart-expense-tracker/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── charts.js
│   └── storage.js
└── README.md
```

## Architecture
- `index.html`: semantic page structure and modal forms
- `css/style.css`: theme variables, layout, components and responsive rules
- `js/storage.js`: browser persistence abstraction
- `js/charts.js`: reusable Chart.js rendering functions
- `js/app.js`: state, event handling, CRUD, calculations and UI rendering

## Data and privacy
This version stores data in the current browser's LocalStorage. It does not use a server or user authentication. Clearing browser storage removes locally saved transactions. For a production deployment, add a backend, authentication, server-side validation and database backups.

## Deployment
### GitHub Pages
1. Create a GitHub repository, for example `smart-expense-tracker`.
2. Upload the contents of this folder to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Choose `main` and `/ (root)`, then save.
6. Wait for the deployment URL to appear in the Pages section.

### Netlify
1. Sign in to Netlify.
2. Choose **Add new site → Deploy manually**.
3. Drag the extracted project folder into the deploy area.
4. Netlify publishes the static website and gives you a public URL.

## Suggested college-project extensions
- Add user authentication and a database such as Firebase or Supabase.
- Add recurring transactions and category-wise budget limits.
- Add PDF reports and date-range filters.
- Add an import-CSV workflow and automated tests.
