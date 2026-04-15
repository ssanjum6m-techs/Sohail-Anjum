# Ghazali Daily School Report System

A comprehensive, AI-powered daily reporting system designed for Ghazali School in Phalia, Pakistan. This application helps coordinators and administrators track attendance, academic progress, and administrative logs, generating formal reports in both English and Urdu.

## Features

- **Multi-Section Support**: Dedicated forms for Pre-Primary, Primary, Elementary, and Secondary sections.
- **Administrative Logs**: Track office operations, support staff duties, and security logs.
- **AI Report Generation**: Uses Gemini AI to transform raw daily data into polished, formal reports.
- **Bilingual Support**: Generate reports in English or Urdu (Nastaliq font supported).
- **Data Persistence**: Automatically saves your progress locally.
- **Export Options**: Print, copy, or save generated reports.

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- A Gemini API Key (get one at [aistudio.google.com](https://aistudio.google.com/app/apikey))

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/ghazali-school-report.git
   cd ghazali-school-report
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env` file in the root directory and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Build for production:
   ```bash
   npm run build
   ```

## Publishing to GitHub

To publish this project to your own GitHub account:

1. Create a new repository on GitHub.
2. Initialize git and push your code:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/your-username/ghazali-school-report.git
   git push -u origin main
   ```

## Deployment

This app is designed to be deployed as a full-stack application.

### Cloud Run (Recommended)
You can deploy this directly to Google Cloud Run using the provided `server.ts` which handles both the API and static file serving.

### Vercel / Netlify
For frontend-only deployment, ensure you handle the `GEMINI_API_KEY` as an environment variable in your provider's dashboard.

## License

SPDX-License-Identifier: Apache-2.0
