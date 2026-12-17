# Testing Guide - How to Check if Backend is Working

## Step 1: Start MySQL Server

**Option A: If MySQL is installed as a service:**
```powershell
# Check if MySQL service is running
Get-Service -Name MySQL*

# Start MySQL service (replace MySQL80 with your service name)
Start-Service MySQL80
```

**Option B: If MySQL is installed via XAMPP/WAMP:**
- Open XAMPP/WAMP Control Panel
- Start MySQL service

**Option C: Manual start:**
```powershell
# Navigate to MySQL bin directory (example path)
cd "C:\Program Files\MySQL\MySQL Server 8.0\bin"
.\mysqld.exe
```

## Step 2: Verify MySQL is Running

```powershell
# Test MySQL connection
mysql -u root -p
# Enter your password when prompted
# If connected, type: exit
```

## Step 3: Create Database (if not exists)

```powershell
mysql -u root -p
```

Then in MySQL:
```sql
CREATE DATABASE IF NOT EXISTS resqconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

## Step 4: Configure Database Connection

Edit `.env` file in `backend` folder (or create it):
```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/resqconnect
```

## Step 5: Start Backend Server

```powershell
cd "D:\Project\NGO1\NGO\NGO\backend"
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

## Step 6: Test the API

### Method 1: Browser
Open: `http://localhost:8000/docs`

### Method 2: PowerShell
```powershell
# Test register endpoint
Invoke-RestMethod -Uri "http://localhost:8000/api/auth/register" `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"name":"Test User","email":"test@example.com","phone":"+91-1234567890","password":"test123","role":"citizen"}'
```

### Method 3: Using curl (if available)
```powershell
curl -X POST http://localhost:8000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{\"name\":\"Test User\",\"email\":\"test@example.com\",\"phone\":\"+91-1234567890\",\"password\":\"test123\",\"role\":\"citizen\"}'
```

## Expected Results

✅ **Success Indicators:**
- Server starts without errors
- Database tables are created automatically
- API responds at `http://localhost:8000/docs`
- Register endpoint creates user in database
- Login endpoint returns JWT token

❌ **Common Errors:**
- `Can't connect to MySQL server` → MySQL not running
- `Access denied` → Wrong database credentials
- `Database doesn't exist` → Create database first
- `Port 8000 already in use` → Change port or stop other service

## Quick Test Checklist

- [ ] MySQL server is running
- [ ] Database `resqconnect` exists
- [ ] `.env` file has correct DATABASE_URL
- [ ] Backend server starts successfully
- [ ] Can access `http://localhost:8000/docs`
- [ ] Register endpoint works
- [ ] Login endpoint works
- [ ] User data saved in database

## Verify Data in Database

```powershell
mysql -u root -p
```

```sql
USE resqconnect;
SELECT * FROM users;
SELECT * FROM ngos;
```

