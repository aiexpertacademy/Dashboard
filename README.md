# AI Content Dashboard

A Next.js dashboard for managing AI-generated content with Google Sheets integration.

## Features

- View and manage content leads
- Approve/reject content posts
- Real-time synchronization with Google Sheets
- Beautiful, responsive UI with Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 18+ 
- Google Sheets API credentials
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/dashboard.git
cd dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory with:
```
NEXT_PUBLIC_API_URL=your_api_url
```

4. Run the development server:
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the dashboard.

## Build for Production

```bash
npm run build
npm start
```

## Project Structure

- `/app` - Next.js app directory with pages and API routes
- `/components` - React components
- `/lib` - Utility functions and types
- `/public` - Static assets

## License

MIT
