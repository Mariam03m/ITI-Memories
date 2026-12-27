# ITI Memories

[Live Demo](https://mariam03m.github.io/ITI-Memories/) · [Presentation Flow](flow-of-project.md)

ITI Memories is a responsive, browser-based yearbook and community platform for the ITI Assiut branch. It demonstrates a complete student experience using HTML5, CSS3, vanilla JavaScript, JSON data, and browser LocalStorage.

The project is designed as a **class presentation demo**: students can explore trainee profiles, create memories and projects, manage community content, and switch between light and dark themes without a backend.

## Features

- User sign-up and login, kept locally in the current browser
- Graduation countdown and intake overview statistics
- Student directory with search and profile information
- Freelance Hub for browsing and posting small projects
- Memories wall for adding and viewing polaroid-style posts
- Birthday board with birthday wishes
- Project Showcase for class work
- Book Club recommendations
- Soft Skills Cinema resources
- Simulated Community Chat
- Light and dark themes
- Responsive desktop, tablet, and mobile layouts
- JSON export and import for LocalStorage backups

## Demo Scope

This repository is intentionally frontend-only.

- Accounts are stored in browser LocalStorage.
- Data does not synchronize across devices or browsers.
- Login is a demo interface, not production authentication.
- Passwords are not real credentials and must not be reused.
- Chat is simulated and has no server or real-time messaging service.
- The public demo-data JSON file is a seed source, not a private database.

## Run the Project

### Recommended: VS Code Live Server

1. Open the repository in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html`.
4. Select **Open with Live Server**.
5. Use the local address shown by Live Server, usually `http://127.0.0.1:5500`.

Using a local HTTP server is required for the app to fetch `data/config.json` and `data/demo-data.json` reliably. The authentication code also requires a secure context or `localhost` for password hashing.

### Alternative: Python HTTP Server

From the repository root:

```powershell
python -m http.server 5500
```

Then open `http://localhost:5500` in a browser.

## Deploy to GitHub Pages

The repository includes a GitHub Actions workflow that deploys the static site whenever changes are pushed to `main`.

1. Push the repository to GitHub.
2. Open **Settings → Pages** in the GitHub repository.
3. Under **Build and deployment**, select **GitHub Actions** as the source.
4. Open the **Actions** tab and run or wait for **Deploy to GitHub Pages**.
5. Use the deployment URL displayed by the workflow or the Pages environment.

For a manual deployment, use **Actions → Deploy to GitHub Pages → Run workflow**.

Live deployment:

- https://mariam03m.github.io/ITI-Memories/

## First-Time Use

1. Open the home page as a guest.
2. Select the account icon and open **Sign up**.
3. Enter sample profile details and use a throwaway password.
4. The app creates a local account and trainee profile.
5. Browse the pages in the navigation bar.
6. Use the **Dark** or **Light** button to change the theme.
7. Use the account icon to log out.

The setup page is not included in the main navigation, but its source is still available at `pages/setup.html`.

## Project Structure

```text
ITI-Memories/
├── assets/
│   └── images/              # Logos and visual assets
├── css/
│   ├── style.css            # Base layout and shared styles
│   ├── components.css       # Cards, controls, forms, and components
│   └── responsive.css       # Responsive breakpoints
├── data/
│   ├── config.json          # Branch, intake, theme, and app settings
│   └── demo-data.json       # Seed data for the demo
├── js/
│   ├── auth.js              # Demo sign-up and login behavior
│   ├── storage.js           # Config, data loading, and LocalStorage helpers
│   ├── main.js              # Shared navigation, theme, and page bootstrapping
│   └── *.js                 # Feature-specific page logic
├── pages/
│   └── *.html               # Feature pages
├── flow-of-project.md       # User flow and presentation notes
└── index.html               # Guest and logged-in home page
```

## Data and Storage

Demo content is loaded from `data/config.json` and `data/demo-data.json`.

The app stores these collections in LocalStorage:

- Students
- Projects
- Memories
- Books
- Cinema items
- Legacy timeline seed data
- Chat messages
- Birthday wishes
- Accounts
- Active session
- Theme preference
- Configuration overrides

LocalStorage entries are namespaced with the prefix configured in `data/config.json`.

To preserve or transfer browser data:

1. Open `pages/setup.html` or access the setup page from a direct URL.
2. Select **Export JSON Below**.
3. Copy or save the displayed JSON.
4. Use **Import JSON Below** on another browser to restore it.
5. Use **Reset Demo Data** to restore the JSON seed content.

## Customize the Demo

Update `data/config.json` to change presentation values such as:

- App name
- Motto
- Branch name
- Intake name
- Track
- Accent color
- Graduation date
- Organization details
- Logo paths
- Storage key prefix

Update `data/demo-data.json` to change the initial students, projects, memories, books, cinema, chat, or other seeded content.

For a new branch or intake, back up the project and update the configuration and demo data together.

## Technical Notes

- No build step or package manager is required.
- JavaScript modules are loaded as classic scripts in page HTML files.
- JSON files are loaded with the Fetch API.
- Browser storage is approximately limited to 5 MB per origin.
- Clearing site data in the browser removes accounts and all saved changes.
- The app is not connected to a database or external API.
- The UI uses semantic HTML and responsive CSS for desktop and mobile presentation.

## Presentation Discussion

### Problem

ITI trainees need a single place to remember the learning journey, recognize classmates, share useful projects and memories, and create a sense of community.

### Solution

ITI Memories turns those needs into a simple digital yearbook. The home page provides an overview, while focused pages cover students, projects, memories, birthdays, books, soft skills, and chat.

### Technologies

- **HTML5:** semantic structure and accessible forms
- **CSS3:** responsive layout, components, and themes
- **Vanilla JavaScript:** page logic and DOM rendering
- **Fetch API:** loading local JSON configuration and seed data
- **LocalStorage:** browser-only persistence and demo authentication

### Strengths

- Clear and consistent navigation
- Separate feature pages with shared components
- Responsive layout and dark/light themes
- No installation or build process
- Easy JSON customization and reset workflow

### Limitations

- No shared database or real multi-user synchronization
- Demo authentication is browser-local
- Chat messages are simulated
- Data can be lost if browser storage is cleared
- The app is not intended to handle sensitive or production data

### Possible Next Steps

- Add a backend and database
- Implement secure server-side authentication
- Add real chat and notifications
- Store uploaded images externally
- Add role-based moderation
- Add automated tests and CI/CD deployment
- Convert repeated page logic into reusable components

## Disclaimer

ITI Memories is an independent student project created for an educational discussion and demo. It is not an official Information Technology Institute website.
