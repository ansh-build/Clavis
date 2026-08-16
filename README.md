# CLAVIS

A premium, immersive course vault application built for high-ticket ecosystems and elite communities. Designed with fluid animations, dynamic data binding, and comprehensive state persistence.

## Major Features
- **Cinematic GSAP Hero Integration**: High-performance canvas and scroll animations that render fluid 3D globe transitions and storyboards.
- **Dynamic Course Vault**: Fully state-managed 100-course catalog.
- **Course Manager**: Live admin functionality allowing for localized publishing, unpublishing, editing, and JSON exports of the course ecosystem.
- **Advanced State Persistence**: Uses Zustand middleware to store and migrate user data structures safely.

## Tech Stack
- React 19 (Vite)
- GSAP (ScrollTrigger)
- Zustand (State Management)
- Lucide React (Icons)
- React Router DOM
- TypeScript

## Installation
The project relies on standard Node package managers. Ensure you are running Node 22+.
```bash
npm install
```

## Running the Project

### Development Server
```bash
npm run dev
```

### Production Build
```bash
npm run build
```
This produces the final output inside the `dist/` folder for deployment.

## Environment Variables
Create a local `.env` file using the `.env.example` template:
```env
VITE_OWNER_PASSWORD=your_secure_password_here
```
*(This is required to access the Course Manager interface).*

## Course Data Structure
The application uses local JSON for initialization and state management.

- **Initial Data**: Place the core course dataset inside `src/data/CLAVIS_Courses_Final_100.json`.
- **Course Images**: Place exactly numbered image files (e.g. `001-course.webp`) inside `public/course-images/`.

Do not rename the public assets directory without updating the configuration paths.
