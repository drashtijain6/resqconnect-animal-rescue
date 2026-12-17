# ResQConnect API Contracts & Integration Plan

## Database: MySQL with SQLAlchemy ORM

### Tables Structure

#### 1. users
- id (PK, auto-increment)
- name, email (unique), phone, password_hash
- role: citizen/ngo/volunteer/admin
- ngo_id (FK, nullable)
- created_at, updated_at

#### 2. ngos
- id (PK)
- name, address, contact_phone
- latitude, longitude, service_radius_km
- status: pending/approved/rejected
- created_at, updated_at

#### 3. rescues
- id (PK)
- reporter_id (FK → users)
- assigned_ngo_id (FK → ngos, nullable)
- photo_url, thumbnail_url
- description, species, category (bird/animal)
- severity (low/medium/high/critical)
- latitude, longitude, address
- status (reported/accepted/in_transit/rescued/rejected)
- tags (JSON array)
- created_at, updated_at, rescued_at

#### 4. donations
- id (PK)
- donor_id (FK → users, nullable for anonymous)
- rescue_id (FK → rescues, nullable for general donations)
- donor_name, donor_email
- amount, currency (INR)
- payment_provider (razorpay)
- payment_id, order_id
- status (pending/success/failed)
- receipt_url
- created_at

#### 5. adoptions
- id (PK)
- name, species, breed, age, sex
- photo_url, description, health_notes, temperament
- location, ngo_id (FK → ngos)
- status (available/reserved/adopted)
- adoption_fee
- created_at, updated_at

#### 6. messages
- id (PK)
- rescue_id (FK → rescues)
- sender_id (FK → users)
- message_text
- created_at, read (boolean)

#### 7. notifications
- id (PK)
- user_id (FK → users)
- type, title, message
- rescue_id (FK, nullable)
- read (boolean)
- created_at

---

## API Endpoints

### Authentication
- POST /api/auth/register - Register user (citizen/ngo/volunteer)
- POST /api/auth/login - Login with email/password, returns JWT
- GET /api/auth/me - Get current user profile

### Rescues
- POST /api/rescues - Create rescue report
- GET /api/rescues - List rescues (with filters: status, category, severity, distance)
- GET /api/rescues/:id - Get rescue details
- PUT /api/rescues/:id/status - Update rescue status (NGO/admin only)
- POST /api/rescues/:id/accept - Accept rescue (NGO/volunteer)

### NGOs
- GET /api/ngos - List NGOs
- GET /api/ngos/nearby - Get nearby NGOs based on lat/lng
- PUT /api/ngos/:id/approve - Approve NGO (admin only)

### Donations
- POST /api/donations/create-order - Create Razorpay order
- POST /api/donations/verify - Verify payment webhook
- GET /api/donations - List donations (admin/ngo)

### Adoptions
- GET /api/adoptions - List adoptable animals
- GET /api/adoptions/:id - Get adoption details
- POST /api/adoptions/:id/apply - Apply for adoption

### Chat/Messages
- GET /api/messages/:rescueId - Get messages for rescue
- POST /api/messages - Send message
- WebSocket /ws for real-time updates

### Notifications
- GET /api/notifications - Get user notifications
- PUT /api/notifications/:id/read - Mark as read

---

## Frontend Integration Points

### Replace Mock Data:
1. **mock.js usage** → Replace with axios calls to backend
2. **localStorage auth** → Keep for JWT token storage
3. **Geolocation** → Keep browser API, send coords to backend
4. **Image upload** → Upload to Cloudinary from frontend, send URL to backend

### API Service Layer (to create):
- `/frontend/src/services/api.js` - Axios instance with auth headers
- `/frontend/src/services/auth.js` - Login, register, getMe
- `/frontend/src/services/rescues.js` - CRUD rescues
- `/frontend/src/services/donations.js` - Donation flow
- `/frontend/src/services/adoptions.js` - Adoption queries

---

## Environment Variables Needed

### Backend (.env)
```
DATABASE_URL=mysql://user:password@localhost:3306/resqconnect
JWT_SECRET=your-secret-key
JWT_ALGORITHM=HS256
CLOUDINARY_CLOUD_NAME=placeholder
CLOUDINARY_API_KEY=placeholder
CLOUDINARY_API_SECRET=placeholder
RAZORPAY_KEY_ID=placeholder
RAZORPAY_KEY_SECRET=placeholder
```

### Frontend (.env)
```
REACT_APP_BACKEND_URL=http://localhost:8001
REACT_APP_GOOGLE_MAPS_API_KEY=placeholder
REACT_APP_CLOUDINARY_CLOUD_NAME=placeholder
REACT_APP_CLOUDINARY_UPLOAD_PRESET=unsigned_preset
REACT_APP_RAZORPAY_KEY_ID=placeholder
```

---

## Implementation Order

### Phase 1: Backend Foundation
1. Setup MySQL connection with SQLAlchemy
2. Create all database models
3. Setup JWT authentication
4. Create user registration/login endpoints

### Phase 2: Core Rescue Features
1. Rescue CRUD endpoints
2. Image upload to Cloudinary
3. Geolocation-based queries (nearby rescues, NGOs)
4. Status update logic

### Phase 3: Integrations
1. Razorpay payment integration
2. Donation flow with receipt generation
3. Adoption system

### Phase 4: Frontend Integration
1. Replace mock.js with real API calls
2. Create API service layer
3. Update all pages to use real data
4. Add error handling and loading states

### Phase 5: Real-time Features (Optional)
1. Socket.io for notifications
2. Real-time chat
3. Live rescue updates

---

## Testing Strategy
- Use Razorpay test keys for payment testing
- Use Cloudinary free tier for image uploads
- Test geolocation queries with sample coordinates
- Seed database with 2-3 NGOs for testing
