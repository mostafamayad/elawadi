# AL-MIMAR Architecture CMS

A full-stack architecture portfolio website with a custom-built Python CMS (Admin Panel).

## Features
- **Dynamic Content**: Manage everything (Hero, Services, Portfolio, Blog, About, Contact) from the Admin Panel.
- **Secure CMS**: Password-protected dashboard with session tokens and hashing.
- **Image Uploads**: Direct image management for projects and blog posts.
- **Bilingual Ready**: Built-in language switcher support.
- **Responsive Design**: Elegant dark & gold theme that works on all devices.

## How to Run Locally
1. Ensure you have Python 3.x installed.
2. Open your terminal in the project directory.
3. Run the server:
   ```bash
   python app_server.py
   ```
4. Open your browser:
   - **Website**: [http://localhost:8080](http://localhost:8080)
   - **Admin Panel**: [http://localhost:8080/admin.html](http://localhost:8080/admin.html)

## Deployment (Free Hosting)
You can deploy this project for free on platforms like **Render**, **Railway**, or **PythonAnywhere**.

### Deploying to Render:
1. Push your code to GitHub.
2. Create a "New Web Service" on Render.
3. Connect your GitHub repository.
4. Set:
   - **Runtime**: `Python`
   - **Start Command**: `python app_server.py`
5. Render will automatically assign a `PORT` environment variable, which the server is already configured to use.

## Admin Credentials
- **Username**: `admin`
- **Password**: `design2024`
