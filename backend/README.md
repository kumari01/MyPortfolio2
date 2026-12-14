# Portfolio Backend Service (Nodemailer)

This is the backend server for sending email notifications whenever someone submits a message through the contact form on your portfolio website.

---

## 🚀 Setup & Setup Instructions

### 1. Install Dependencies
Open a terminal in the `backend` folder and run:
```bash
npm install
```

### 2. Configure Environment Variables
Open the `.env` file in the `backend` directory (or copy from `.env.example`) and fill in your credentials:

```env
PORT=5000
EMAIL_SERVICE=gmail
EMAIL_USER=kumarigadi01@gmail.com
EMAIL_PASS=your_16_digit_app_password
RECEIVER_EMAIL=kumarigadi01@gmail.com
```

> **Note for Gmail users:**
> `EMAIL_PASS` must be a **Gmail App Password**, not your normal Gmail login password.
> 
> **How to create a Gmail App Password:**
> 1. Go to your [Google Account](https://myaccount.google.com/).
> 2. Select **Security** from the left navigation menu.
> 3. Under *How you sign in to Google*, ensure **2-Step Verification** is enabled.
> 4. Search for **App Passwords** in the search bar at the top (or under 2-Step Verification).
> 5. Create a new App Password (name it e.g., "Portfolio Website") and copy the 16-character code into `EMAIL_PASS`.

---

## 🏃 Run the Server

- **Development Mode (Auto-reload on changes):**
  ```bash
  npm run dev
  ```

- **Production Mode:**
  ```bash
  npm start
  ```

The server runs at `http://localhost:5000`.

---

## 📡 API Endpoints

- **`GET /api/health`**: Health check to verify server status.
- **`POST /api/send-email`**: Contact form submission handler.
  - **Body Format (JSON):**
    ```json
    {
      "name": "Jane Doe",
      "email": "jane@example.com",
      "message": "Hello, I would like to collaborate on an AI project!"
    }
    ```
