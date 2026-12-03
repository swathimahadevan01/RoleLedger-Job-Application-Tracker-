# RoleLedger — Job Application Tracker

A focused, full-stack job application tracker built with **React (Vite)**, **Node.js**, **Express**, and **MongoDB (Mongoose)**. Designed to be clean to build in one focused day and easy to explain in technical interviews.

## Features

- **Add a job application**: Log `company`, `role`, `date`, and `status` (`Applied`, `Interview`, `Rejected`, `Offer`).
- **View & filter applications**: Browse all applications sorted by date, filter by status tabs, or search by company/role.
- **Update status inline**: Change an application's status directly from any row (`PATCH /api/jobs/:id`).
- **Delete an entry**: Remove entries with inline confirmation (`DELETE /api/jobs/:id`).
- **Pipeline summary**: Live counts for total applications, active interviews, offers received, and interview rate.
- **One-Day Build Plan & REST API Reference**: Built-in tabs for tracking the 8-hour build roadmap and copying cURL/JSON examples for Postman or Thunder Client.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS
- **Backend**: Node.js, Express 4
- **Database**: MongoDB Atlas via Mongoose (`server/models/Job.ts`), with automatic local JSON fallback (`data/jobs.json`) when `MONGODB_URI` is not set

## REST API Endpoints

| Method | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/jobs` | List all job applications (supports `?status=` and `?q=`) |
| `POST` | `/api/jobs` | Create a new job application |
| `PATCH` | `/api/jobs/:id` | Update application status (`Applied`, `Interview`, `Rejected`, `Offer`) |
| `DELETE` | `/api/jobs/:id` | Delete an application by ID |

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (copy `.env.example` to `.env` or set in Secrets):
   ```env
   MONGODB_URI="your_mongodb_atlas_connection_string"
   ```
   *(If `MONGODB_URI` is omitted, the server automatically stores records locally in `data/jobs.json` so you can run and test immediately.)*
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.
