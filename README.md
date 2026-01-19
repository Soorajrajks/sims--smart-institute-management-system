
# Smart UIMS Deployment

This project is a modern React SPA using Browser-native ESM and Tailwind CSS.

## Deployment to Vercel

1. **Create a GitHub Repository**: Push all the files in this project to a new repository on GitHub.
2. **Connect to Vercel**: 
   - Log in to [Vercel](https://vercel.com).
   - Click **New Project**.
   - Select your GitHub repository.
3. **Configure**: 
   - The Framework Preset should be **Other** or **Static**.
   - The Build Command can be left empty.
   - The Output Directory can be left as `.` (root).
4. **Deploy**: Click the **Deploy** button.

## Local Development
To run this project locally, simply use a static file server:
```bash
npx serve .
```
Or open `index.html` in a modern browser that supports ESM.
