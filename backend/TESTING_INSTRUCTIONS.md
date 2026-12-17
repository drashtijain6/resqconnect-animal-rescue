# Testing Instructions - Verify Data is Saved to Database

## ✅ How Registration Works (Saves Data)

When you register a new user:
1. **Data is SAVED** to the `users` table in MySQL database
2. **Password is hashed** before saving (never stored in plain text)
3. **User gets a JWT token** and can immediately login
4. **Each registration creates a NEW record** in the database

## ✅ How Login Works (Reads Data)

When you login:
1. **System READS** from the `users` table
2. **Verifies password** against stored hash
3. **Returns JWT token** if credentials match
4. **Does NOT create new records** - only checks existing ones

## 🧪 Step-by-Step Testing

### Step 1: Start Backend Server
```powershell
cd "D:\Project\NGO1\NGO\NGO\backend"
python -m uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

### Step 2: Check Database is Empty (Before Registration)
```powershell
cd "D:\Project\NGO1\NGO\NGO\backend"
python verify_database.py
```
**Expected:** "No users found in database!"

### Step 3: Register a NEW User via Frontend
1. Open: `http://localhost:3000/auth/register`
2. Fill form with **NEW** data (different email each time):
   - Name: `John Doe`
   - Email: `john.doe@example.com` (use unique email)
   - Phone: `+91-1234567890`
   - Password: `test123`
   - Role: Citizen
3. Click "Create Citizen Account"
4. **Success message should appear**

### Step 4: Verify Data Was Saved
```powershell
cd "D:\Project\NGO1\NGO\NGO\backend"
python verify_database.py
```
**Expected:** You should see your new user listed with:
- Name: John Doe
- Email: john.doe@example.com
- Phone: +91-1234567890
- Role: citizen
- Created timestamp

### Step 5: Test Login with Saved Data
1. Open: `http://localhost:3000/auth/login`
2. Use the **SAME credentials** you just registered:
   - Email: `john.doe@example.com`
   - Password: `test123`
3. Click "Login"
4. **Should login successfully** (because data was saved in Step 3)

### Step 6: Register Another User (Verify Multiple Records)
1. Register with **DIFFERENT email**: `jane.smith@example.com`
2. Run `python verify_database.py` again
3. **Expected:** You should see BOTH users (John Doe AND Jane Smith)

## 🔍 Alternative: Check via phpMyAdmin

1. Open: `http://localhost/phpmyadmin`
2. Select database: `resqconnect`
3. Click on `users` table
4. Click "Browse" tab
5. You should see all registered users with their data

## ✅ Verification Checklist

- [ ] Backend server is running
- [ ] Database is empty initially
- [ ] Register a new user via frontend
- [ ] Run `verify_database.py` - see new user
- [ ] Login with same credentials - works
- [ ] Register another user - see both users in database
- [ ] Each registration creates a NEW record

## 🐛 Troubleshooting

**If registration doesn't save data:**
- Check backend terminal for errors
- Verify MySQL is running
- Check `.env` file has correct database URL
- Ensure database `resqconnect` exists

**If you see "Email already registered":**
- That email already exists in database
- Use a different email address
- Or check existing users with `verify_database.py`

**If login fails:**
- Make sure you registered first (data must exist)
- Check password is correct
- Verify user exists in database

## 📝 Important Notes

1. **Registration = SAVES data** (creates new record)
2. **Login = READS data** (checks existing record)
3. **Each registration creates a NEW user** in database
4. **You can register unlimited users** (each with unique email)
5. **Data persists** - even after restarting server

