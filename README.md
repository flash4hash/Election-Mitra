# 🗳️ Election-Mitra

<p align="center">
  <img src="./screenshot.png" alt="Election-Mitra Desktop UI" height="400"/>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="./screenshot2.png" alt="Election-Mitra Mobile UI" height="400"/>
</p>
<p align="center">
  <em>A sleek, multilingual voter action plan generator powered by Google Gemini.</em>
</p>

Election-Mitra is a modern, responsive web application designed to help Indian citizens prepare for upcoming elections. By leveraging the **Google Gemini AI SDK**, the app generates personalized, highly-actionable 3-step action plans based on a user's specific voting status (e.g., turning 18, moving to a new city, or losing a Voter ID).

## ✨ Features

- **Multilingual Support (i18n)**: Fully localized user interface and AI-generated plans in 6 languages: English, Hindi, Kannada, Tamil, Telugu, and Bengali.
- **AI-Powered Checklists**: Instantly generates contextual 3-step voting guides using the `gemini-flash-latest` model.
- **Premium Dark/Light UI**: A beautiful, high-contrast user interface with neon glows, glassmorphism, responsive design, and persistent theme switching.
- **Export & Share**: 1-click "📋 Copy Plan" with a dynamic Toast notification, and a dedicated "📄 Download PDF" engine powered by `html2pdf.js` for clean, branded, emoji-free official document generation.
- **Resilient Architecture**: Built-in exponential backoff, retry logic, and graceful UI error handling for API Rate Limits (429) and network failures.
- **Strict Formatting Engine**: Enforces absolute URL rules inside the AI prompt to ensure official government domains are always rendered as secure, clickable links.

## 🚀 Tech Stack

- **Frontend**: Vanilla HTML5, CSS3 (CSS Variables, Flexbox), JavaScript (ES6+), `html2pdf.js` via CDN.
- **Backend**: Node.js, Express.js.
- **AI Integration**: `@google/generative-ai` SDK.

## 🛠️ Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/flash4hash/Election-Mitra.git
   cd Election-Mitra
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   - Create a `.env` file in the root directory.
   - Add your Gemini API key (see `.env.example`):
     ```env
     GEMINI_API_KEY=your_api_key_here
     PORT=3000
     ```

4. **Start the Server**:
   ```bash
   npm start
   ```

5. Open your browser and navigate to `http://localhost:3000`.

## 🏆 Built for PromptWars
This project was built and submitted for the **Virtual: PromptWars India**, focusing on the "Election Process Education" vertical.