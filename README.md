# SpendWise — Personal Finance Workspace

SpendWise is a full-stack personal finance application for tracking accounts, income, expenses, transfers, budgets, recurring payments and savings goals. It includes a dashboard and analytics views to help users understand their cash flow.

<p align="center">
  <strong><a href="https://spend-wise-front.vercel.app/">Open SpendWise</a></strong>
  &nbsp;·&nbsp;
  <a href="https://spend-wise-backend-mu.vercel.app/api/v1/health">API health</a>
</p>

## Demo access

The following account is intended for public product demonstrations only. The credentials are deliberately public in this repository.

| Field | Demo value |
|---|---|
| Name | SpendWise Demo |
| Email | `demo@spendwise.test` |
| Password | `SpendWiseDemo2026` |

**First-time activation is required.** This demo account has not been pre-created in the production database. Register it once from the [SpendWise registration page](https://spend-wise-front.vercel.app/register) using the exact name, email and password above. Then initialize its sample finance data using the backend seed instructions below. After initialization, use the same email and password on the sign-in page.

> **Public demo warning:** Anyone who can access this public repository can read these credentials and sign in to the demo account. Use it only for fictional sample data. Never enter real bank details, passwords, account numbers or personal financial records. Other demo visitors may modify or delete the sample records.

### Populate the demo account

The backend repository contains a guarded seed script that creates sample data for a dedicated, empty user. It refuses to run unless explicitly enabled and refuses to add sample records if the user already has finance records.

1. Clone the [SpendWise backend](https://github.com/Atulshere18/SpendWise_backend) and install dependencies with `npm ci`.
2. Configure a local backend `.env` with your MongoDB Atlas connection string as `MONGODB_URI`. Do not commit this file or put this value in frontend environment variables.
3. From the backend repository, run the following in PowerShell:

   ```powershell
   $env:SEED_DEMO_DATA="true"
   $env:DEMO_USER_EMAIL="demo@spendwise.test"
   npm run seed:demo
   ```

4. Sign in to the live frontend with the demo credentials above.

The seed script creates two INR accounts, five transactions, two current-month budgets, two savings goals (including one contribution) and one monthly recurring expense. It only targets the email supplied through `DEMO_USER_EMAIL`.

## Features

- **Dashboard:** net worth, monthly income and expenses, savings, spending breakdown, recent activity and budget progress.
- **Accounts:** manage bank, cash, wallet, savings and credit accounts.
- **Transactions:** record income, expenses, transfers and refunds; search, filter and export activity.
- **Budgets:** create overall and category spending limits and review usage.
- **Recurring payments:** schedule and manage repeated income or expenses.
- **Savings goals:** set targets and track contributions or withdrawals.
- **Analytics:** review trends and category-level spending.
- **Preferences:** light, dark and system appearance modes.
- **Responsive interface:** desktop sidebar, mobile navigation drawer and keyboard-friendly controls.

## Tech stack

- React 19
- Vite 8
- React Router 7
- Tailwind CSS 4
- Axios
- Recharts
- Lucide React

The backend is maintained separately in [Atulshere18/SpendWise_backend](https://github.com/Atulshere18/SpendWise_backend) and uses Node.js, Express, MongoDB and Mongoose.

## Run the frontend locally

### Requirements

- Node.js 22 or a compatible version supported by Vite 8
- npm

### Setup

```bash
git clone https://github.com/Atulshere18/SpendWise_front.git
cd SpendWise_front
npm ci
```

Copy `.env.example` to `.env` and set the API origin:

```env
VITE_API_URL=https://spend-wise-backend-mu.vercel.app
```

For local backend development, use `http://localhost:5000` instead.

Start the development server:

```bash
npm run dev
```

Open the local URL printed by Vite.

## Quality checks

```bash
npm run lint
npm run build
npm run preview
```

GitHub Actions runs lint and production-build checks for pushes and pull requests targeting `main`.

## Deployment configuration

For the frontend Vercel project, configure:

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://spend-wise-backend-mu.vercel.app` |

For the backend Vercel project, configure its private server-side variables separately. In particular, `CLIENT_URL` must be the frontend origin:

```text
https://spend-wise-front.vercel.app
```

Never expose `MONGODB_URI`, JWT secrets or other private credentials through `VITE_*` variables.

## Repositories and links

- Frontend: https://github.com/Atulshere18/SpendWise_front
- Backend: https://github.com/Atulshere18/SpendWise_backend
- Production app: https://spend-wise-front.vercel.app/
- Backend health: https://spend-wise-backend-mu.vercel.app/api/v1/health
