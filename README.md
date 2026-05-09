# Team Task Manager

A complete, beginner-friendly full-stack web application built with Python Flask, SQLite, HTML, CSS, and JavaScript.

## Features

* User Signup and Login (Session-based Authentication)
* Role-based Access (Admin and Member)
* Admins can create Projects and Tasks
* Members can view their assigned tasks and update status
* Dynamic Task status tracking (Pending, In Progress, Completed)
* Dashboard with task statistics
* Beautiful, responsive UI with smooth transitions and glassmorphism touches

## Complete Folder Structure

```text
team-task-manager/
├── app.py                  # Main backend application and DB models
├── init_db.py              # Script to initialize database and demo users
├── requirements.txt        # Python dependencies
├── Procfile                # Railway deployment configuration
├── runtime.txt             # Python version for Railway
├── README.md               # Project instructions
├── static/
│   ├── css/
│   │   └── style.css       # Custom styling (CSS Variables, Flexbox, UI design)
│   └── js/
│       └── main.js         # Frontend JavaScript (AJAX fetch for Task Status)
└── templates/
    ├── base.html           # Main layout, Navbar
    ├── index.html          # Landing Page
    ├── login.html          # Login Form
    ├── signup.html         # Registration Form
    ├── dashboard.html      # Overview (Stats, pending/completed tasks)
    ├── projects.html       # Project list and creation modal
    └── project_detail.html # Tasks within a specific project
```

## Step-by-step Instructions to Run Locally in VS Code

1. **Open VS Code:** Open the `team-task-manager` folder in VS Code.
2. **Open Terminal:** In VS Code, go to `Terminal` -> `New Terminal`.
3. **Create a Virtual Environment (Recommended):**
   ```bash
   python -m venv venv
   ```
4. **Activate Virtual Environment:**
   * **Windows:** `venv\Scripts\activate`
   * **Mac/Linux:** `source venv/bin/activate`
5. **Install Dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
6. **Initialize the Database & Demo Users:**
   ```bash
   python init_db.py
   ```
   *This will create the `instance/taskmanager.db` file and populate it with sample users.*
7. **Run the Application:**
   ```bash
   python app.py
   ```
8. **View in Browser:** Open `http://127.0.0.1:5000` in your web browser.

## Sample Demo Users

| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` |
| **Member**| `demo` | `demo123` |

*(You can also sign up for new accounts on the Signup page)*

## GitHub Upload Steps

1. Create a new repository on [GitHub](https://github.com/).
2. In your VS Code terminal, initialize a local Git repository:
   ```bash
   git init
   ```
3. Add a `.gitignore` file to ignore the virtual environment and database:
   * Create a file named `.gitignore` and add: 
     ```
     venv/
     __pycache__/
     instance/
     taskmanager.db
     ```
4. Add all files and commit:
   ```bash
   git add .
   git commit -m "Initial commit of Team Task Manager"
   ```
5. Link to your GitHub repository and push:
   ```bash
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

## Railway Deployment Steps

1. Go to [Railway.app](https://railway.app/) and login with GitHub.
2. Click **"New Project"** -> **"Deploy from GitHub repo"**.
3. Select your `team-task-manager` repository.
4. Railway will automatically detect the `Procfile` and `requirements.txt` and start the build process.
5. **Important Note for SQLite on Railway:**
   * Railway file systems are ephemeral (temporary). Every time you deploy, the `taskmanager.db` will be reset.
   * To keep your data persistent on Railway, go to your service settings -> **Volumes** -> Click **"Add Volume"**.
   * Mount the volume to the path where your database is stored (e.g., `/app/instance` if Flask creates it there).
   * Note: A robust production application should eventually migrate from SQLite to PostgreSQL (which Railway provides as a 1-click database plugin).
6. Once deployed, click the **"Generate Domain"** button in the Settings tab to get a live URL for your app.
