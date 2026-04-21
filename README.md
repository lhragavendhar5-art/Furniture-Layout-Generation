# Furniture Layout Generator

A full-stack web application that helps users design and visualize furniture layouts for their rooms. Built with React, FastAPI, and MongoDB.

## Features

- User authentication (registration & login)
- Room dimension configuration
- Furniture selection and placement
- Automatic layout generation
- Layout preview and history
- PDF export of layouts

## Project Structure

```
.
├── backend/              # FastAPI application
│   ├── main.py          # Entry point
│   ├── config.py        # Configuration
│   ├── database.py      # MongoDB connection
│   ├── models.py        # Data models
│   ├── layout_engine.py # Layout generation logic
│   ├── pdf_export.py    # PDF export functionality
│   └── routes/          # API endpoints
├── frontend/            # React + Vite application
│   ├── src/
│   │   ├── pages/       # Page components
│   │   ├── components/  # Reusable components
│   │   ├── services/    # API service
│   │   └── context/     # React context
│   └── public/          # Static assets
└── tools/              # Utility scripts
    └── start-mongodb.ps1
```

## Prerequisites

- **Node.js** 16+ (for frontend)
- **Python** 3.9+ (for backend)
- **MongoDB** (local or remote)

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd furniture-layout-generator
```

### 2. Setup Environment Variables

Copy `.env.example` to `.env` and update with your settings:

```bash
cp .env.example .env
```

Edit `.env` with your configuration (especially `JWT_SECRET`).

### 3. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install
```

## Running the Application

### Start MongoDB

On Windows, use the provided PowerShell script:

```powershell
.\tools\start-mongodb.ps1
```

Or use Docker:

```bash
docker run -d -p 27017:27017 mongo:latest
```

### Start Backend

```bash
cd backend

# Activate virtual environment (if not already active)
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Run the server
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`
API documentation: `http://localhost:8000/docs`

### Start Frontend

In a new terminal:

```bash
cd frontend

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

## Building for Production

### Backend

The backend is production-ready as-is with Uvicorn.

### Frontend

```bash
cd frontend
npm run build
```

Generated files will be in `frontend/dist/`

## API Documentation

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation.

## Available Routes

### Backend API

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/layouts` - Get user's saved layouts
- `POST /api/layouts` - Create new layout
- `GET /api/layouts/{id}` - Get specific layout
- `DELETE /api/layouts/{id}` - Delete layout
- `GET /api/furniture` - Get available furniture

### Frontend Pages

- `/` - Home page
- `/login` - Login
- `/register` - Register
- `/room-config` - Configure room dimensions
- `/room-details` - Add furniture details
- `/generated-layout` - View generated layout
- `/history` - View saved layouts

## Configuration

Edit `.env` file to customize:

- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens (change in production!)
- `JWT_ALGORITHM` - JWT algorithm (default: HS256)
- `JWT_EXP_HOURS` - Token expiration time in hours
- `CORS_ORIGINS` - Allowed CORS origins

## Security Notes

⚠️ **Important**: 
- Never commit `.env` file with real secrets
- Change `JWT_SECRET` in production to a long, random string
- Use HTTPS in production
- Set appropriate `CORS_ORIGINS` for your domain

## Troubleshooting

### MongoDB Connection Failed
- Ensure MongoDB is running and accessible at the configured `MONGODB_URI`
- Check `MONGODB_URI` in `.env` file

### CORS Errors
- Verify `CORS_ORIGINS` in `.env` matches your frontend URL
- Ensure the backend is running and accessible

### Port Already in Use
- Backend (8000): Change in `main.py` or use `uvicorn main:app --port 8001`
- Frontend (5173): Vite will use next available port automatically

## Development

### Adding New Dependencies

**Backend:**
```bash
pip install package-name
pip freeze > requirements.txt
```

**Frontend:**
```bash
npm install package-name
```

## Contributing

1. Create a feature branch (`git checkout -b feature/your-feature`)
2. Commit changes (`git commit -m 'Add your feature'`)
3. Push to branch (`git push origin feature/your-feature`)
4. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues and questions, please open an issue on GitHub.
