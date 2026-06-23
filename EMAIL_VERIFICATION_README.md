# Email Verification Feature - hw06-email

This branch implements email verification after user registration using Nodemailer.

## Features Implemented

### 1. User Model Enhancement
- Added `verify` field (boolean, default: false)
- Added `verificationToken` field (string, required)
- Password hashing with bcryptjs
- `validPassword()` method for password comparison

### 2. Authentication Endpoints

#### POST `/auth/register`
Register a new user and send verification email.
```json
Request:
{
  "email": "user@example.com",
  "password": "password123"
}

Response (201):
{
  "message": "User registered successfully. Please check your email to verify your account.",
  "user": {
    "email": "user@example.com",
    "subscription": "starter"
  }
}
```

#### POST `/auth/login`
Login with email and password. Email must be verified first.
```json
Request:
{
  "email": "user@example.com",
  "password": "password123"
}

Response (200):
{
  "token": "jwt-token-here",
  "user": {
    "email": "user@example.com",
    "subscription": "starter"
  }
}

Errors:
- 401: Email or password is wrong
- 403: Email not verified
```

#### GET `/auth/verify/:verificationToken`
Verify user email with token from verification link.
```
Response (200):
{
  "message": "Verification successful"
}

Response (404):
{
  "message": "User not found"
}
```

#### POST `/users/verify`
Resend verification email if user doesn't receive it.
```json
Request:
{
  "email": "user@example.com"
}

Response (200):
{
  "message": "Verification email sent"
}

Errors:
- 400: User not found or verification already passed
```

### 3. Protected Routes
- `GET /users/me` - Get current user info (requires Bearer token)

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Update `.env` file with your settings:

**Using Outlook/Office365:**
```env
DB_HOST=mongodb+srv://username:password@cluster.mongodb.net/dbname
JWT_SECRET=your-secret-key
BASE_URL=http://localhost:3000
OUTLOOK_EMAIL=your-email@outlook.com
OUTLOOK_PASSWORD=your-app-password
```

**Using SendGrid (Alternative):**
```env
SENDGRID_API_KEY=your-api-key
```

### 3. Email Provider Setup

#### Option A: Using Outlook (Recommended for Development)
1. Create an account at https://outlook.live.com
2. Create an app-specific password in your Microsoft account security settings
3. Update `.env` with your email and app password

#### Option B: Using SendGrid (Recommended for Production)
1. Sign up at https://sendgrid.com
2. Create an API key in the SendGrid dashboard
3. Update the email service in `config/email.js` to use SendGrid
4. Add your API key to `.env`

### 4. Run the Application
```bash
# Development with nodemon
npm run start:dev

# Production
npm start
```

### 5. Using Docker (Optional)
```bash
# Build and run with Docker Compose
docker-compose up

# Build only
docker-compose build

# Stop containers
docker-compose down
```

## How Email Verification Works

1. **Registration**: User submits email and password
   - Unique verification token is generated using nanoid
   - User document is created with `verify: false`
   - Verification email sent to user's inbox
   - Email contains link: `http://localhost:3000/auth/verify/{verificationToken}`

2. **Email Verification**: User clicks link in email
   - System searches User by verification token
   - Sets `verify: true` and clears `verificationToken`
   - Returns 200 OK response

3. **Subsequent Clicks**: User clicks link again
   - User not found (token was cleared)
   - Returns 404 Not Found

4. **Login**: User logs in
   - Email must be verified (verify: true)
   - Returns JWT token on success
   - Returns 403 if email not verified

5. **Resend Email**: User didn't receive verification email
   - POST to `/users/verify` with email
   - System checks if user is already verified
   - If verified: returns 400 "Verification has already been passed"
   - If not verified: resends email

## Project Structure

```
.
├── config/
│   └── email.js                 # Email service configuration
├── controllers/
│   └── authController.js        # Authentication logic
├── db/
│   └── connection.js            # MongoDB connection
├── middlewares/
│   └── auth.js                  # JWT authentication middleware
├── models/
│   ├── user.js                  # User schema and Joi validation
│   └── contacts.js              # Existing contacts model
├── routes/
│   └── api/
│       ├── users.js             # Auth routes
│       └── contacts.js          # Existing contacts routes
├── app.js                       # Express app configuration
├── server.js                    # Server entry point
├── .env                         # Environment variables
├── Dockerfile                   # Docker configuration
├── docker-compose.yml           # Docker Compose setup
└── package.json                 # Dependencies
```

## Testing Email Verification

### 1. Register User
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 2. Check Email for Verification Link
Look for email from your OUTLOOK_EMAIL address with verification link.

### 3. Verify Email
Click the link in email or manually:
```bash
curl http://localhost:3000/auth/verify/{verificationToken}
```

### 4. Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 5. Resend Verification Email
```bash
curl -X POST http://localhost:3000/users/verify \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'
```

## Key Technologies Used

- **Express.js**: Web framework
- **MongoDB/Mongoose**: Database and ODM
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **Nodemailer**: Email sending
- **Joi**: Schema validation
- **nanoid**: Token generation
- **Docker**: Containerization

## Security Considerations

1. **Password Hashing**: Passwords are hashed with bcryptjs before storage
2. **JWT Tokens**: Tokens expire after 7 days
3. **Email Verification**: Prevents account hijacking
4. **Environment Variables**: Sensitive data stored in .env (not in git)
5. **CORS**: Configured for cross-origin requests
6. **Input Validation**: Joi schemas validate all inputs

## Future Enhancements

- [ ] Token expiration handling
- [ ] Rate limiting on email sending
- [ ] OAuth2 integration
- [ ] Two-factor authentication
- [ ] Password reset functionality
- [ ] User profile management
- [ ] Email templates library

## Troubleshooting

### Emails not sending
1. Check `.env` credentials are correct
2. Verify email account settings allow "Less secure apps"
3. For Outlook: Ensure app-specific password is used, not account password
4. Check email spam/junk folder

### Cannot connect to database
1. Verify MongoDB URI in `.env`
2. Check network connection
3. Verify credentials if using Atlas

### JWT errors
1. Ensure JWT_SECRET is set in `.env`
2. Token may have expired (7 days)
3. Clear browser cache if using stored tokens

## License

MIT
