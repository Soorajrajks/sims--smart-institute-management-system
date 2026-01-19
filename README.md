
# Smart UIMS Deployment

This project is a modern React SPA using Browser-native ESM and Tailwind CSS. It is designed to run directly in the browser without a heavy build tool (like Vite or Webpack).

## 🚀 Deployment to Vercel (Recommended Fix)

If you received an error like `react-scripts: command not found`, follow these exact steps:

1. **Push your code** to GitHub/GitLab/Bitbucket.
2. Go to [Vercel](https://vercel.com) and click **"Add New" -> "Project"**.
3. Import your repository.
4. **IMPORTANT - Project Settings**:
   - **Framework Preset**: Change this from "React" to **"Other"**.
   - **Build Command**: Leave this blank (or it will use the `echo` command we added to `package.json`).
   - **Output Directory**: Leave it as `.` (or blank).
5. Click **Deploy**.

### Why did the error happen?
Vercel's "React" preset assumes you are using `create-react-app`, which requires a compilation step. This app is "Zero-Build" and uses Import Maps to load React directly from a CDN, making it faster and lighter.

## Local Development
To run this project locally, simply use a static file server:
```bash
npx serve .
```
Or simply open `index.html` in a modern browser.
