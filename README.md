# AI Money Mentor

A React-based financial education application powered by Claude AI that provides personalized money management guidance and financial literacy support.

## Features

- **AI-Powered Financial Advice**: Interactive chat interface with Claude AI for personalized financial guidance
- **React + Vite**: Modern frontend stack with fast development experience
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Environment Configuration**: Secure handling of API keys via environment variables

## Tech Stack

- **Frontend**: React 18.3.1, Vite 5.4.8
- **Styling**: Tailwind CSS 3.4.13, PostCSS 8.4.47
- **AI**: Anthropic Claude SDK 0.27.0
- **Development**: ESBuild-based build tool with HMR

## Prerequisites

- Node.js (v16 or higher)
- npm (v7 or higher)
- Anthropic API key

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd ai-money-mentor
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Add your Anthropic API key to `.env.local`:
   ```
   VITE_ANTHROPIC_API_KEY=your_api_key_here
   ```

## Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173` (Vite default).

## Building

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project Structure

```
├── src/
│   ├── components/     # Reusable React components
│   ├── context/        # React context for state management
│   ├── pages/          # Page components
│   ├── services/       # API and utility services
│   ├── utils/          # Helper functions
│   ├── App.jsx         # Main App component
│   ├── main.jsx        # Entry point
│   └── index.css       # Global styles
├── api/                # Backend API (if applicable)
├── public/             # Static assets
├── dist/               # Build output
├── index.html          # HTML entry point
├── vite.config.js      # Vite configuration
├── tailwind.config.js  # Tailwind configuration
└── postcss.config.js   # PostCSS configuration
```

## Environment Variables

- `VITE_ANTHROPIC_API_KEY`: Your Anthropic API key for Claude AI integration

For local development, create a `.env.local` file (not committed to version control).

## Deployment

The project is configured for deployment on Vercel. See `vercel.json` for deployment configuration.

## Git Best Practices

The `.gitignore` file ensures the following are not committed:
- `node_modules/` - Dependency directory
- `dist/` - Build output
- `.env` and `.env.local` - Local environment variables
- `.vercel/` - Vercel configuration cache
- `*.log` - Log files

## License

[Add your license information here]

## Contributing

[Add contribution guidelines here]

## Support

For issues or questions, please create an issue in the repository.
