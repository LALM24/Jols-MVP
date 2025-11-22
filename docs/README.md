# JOLS APP - Documentation Hub

Welcome to the Jols App documentation. This folder contains all guides and references for the project.

## 📚 Documentation Files

### 1. **QUICK_START.md** - Start Here! 🚀
- Fresh Supabase project setup
- Environment variable configuration
- Database schema deployment
- Running the app locally
- Troubleshooting common issues

**Start here if you're:**
- Setting up the project for the first time
- Connecting to a new Supabase project
- Testing the app locally

---

### 2. **DATABASE_SCHEMA.md** - Database Structure 💾
- Detailed table definitions
- Data relationships
- Indexes for performance
- Storage bucket requirements
- API endpoint patterns

**Reference this when you:**
- Need to understand database structure
- Adding new database tables
- Writing database queries
- Planning API endpoints

---

### 3. **DEVELOPMENT_GUIDE.md** - Development Reference 👨‍💻
- Project structure overview
- Core concepts (auth, navigation, state)
- Development workflow
- Common tasks (adding screens/components)
- Database query examples
- Deployment checklist

**Use this when you:**
- Adding new features
- Understanding project structure
- Writing code
- Debugging issues

---

## 🚀 Quick Links

- **New to the project?** → Read `QUICK_START.md`
- **Need database info?** → Check `DATABASE_SCHEMA.md`
- **Building a feature?** → See `DEVELOPMENT_GUIDE.md`

---

## 📋 Project Overview

**Jols** is a mobile app for discovering and creating social events ("jols" = parties/hangouts).

### Tech Stack
- **Frontend:** React Native + Expo
- **Backend:** Supabase (PostgreSQL)
- **Storage:** Supabase Storage
- **Navigation:** React Navigation
- **State:** React Context API

### Key Features
1. **User Profiles** - Sign up, profile completion, interests
2. **Event Discovery** - Browse and search for events
3. **Event Management** - Create, edit, delete events
4. **RSVP System** - Coming/Maybe/Not Coming responses
5. **Messaging** - Direct messages and event group chat
6. **Friend System** - Connect with other users
7. **Event Photos** - Share photos from events
8. **Notifications** - Real-time event updates

---

## 📁 Folder Structure

```
docs/
├── README.md                 # This file
├── QUICK_START.md           # Setup guide
├── DATABASE_SCHEMA.md       # Database reference
└── DEVELOPMENT_GUIDE.md     # Development reference

src/
├── components/              # Reusable UI components
├── screens/                # App screens (auth, onboarding, main)
├── context/                # State management
├── navigation/             # Navigation setup
├── services/               # Supabase client
├── constants/              # App constants
└── utils/                  # Utilities

supabase/
├── migrations/             # Database schema files
└── functions/              # Edge Functions (server code)
```

---

## 🔄 Common Workflows

### Setting Up for First Time

1. Read `QUICK_START.md`
2. Create Supabase project
3. Configure environment variables
4. Deploy database schema
5. Run app locally

### Adding a New Feature

1. Plan database changes (if needed) in `DATABASE_SCHEMA.md`
2. Create database migration
3. Add frontend screens/components
4. Connect to backend with queries
5. Test on simulator

### Fixing a Bug

1. Check `DEVELOPMENT_GUIDE.md` for code patterns
2. Use React Native Debugger
3. Check Supabase logs
4. Test fix on simulator
5. Commit and push

---

## 🛠️ Development Tools

- **IDE:** VS Code recommended
- **React Native Debugger:** For debugging
- **Expo Go:** For quick testing
- **Supabase CLI:** For database management
- **Postman/Insomnia:** For API testing

---

## 📞 Support Resources

- **React Native:** https://reactnative.dev/docs
- **Expo:** https://docs.expo.dev
- **Supabase:** https://supabase.com/docs
- **Navigation:** https://reactnavigation.org

---

## 🎯 Development Status

### Current Phase
- ✅ Database schema designed and ready
- ✅ Authentication system in place
- ✅ Onboarding flow prepared
- 🔄 Frontend screens being built
- ⏳ Real-time features (messaging, notifications)
- ⏳ Social features (friends, likes, shares)

### Next Steps
1. Clean up and simplify codebase
2. Build frontend screens
3. Implement core features
4. Add real-time messaging
5. Deploy to production

---

## 📝 Notes

- **Security:** RLS policies will be implemented before launch
- **Database:** Current schema supports all planned features
- **Storage:** Using Supabase Storage for images
- **Scalability:** Database design supports millions of users

---

## ⚠️ Important

**Never commit:**
- `.env.local` (contains secret keys)
- `node_modules/`
- `.DS_Store` (macOS)
- `*.jks` (Android keys)

**Before Launch:**
- Implement RLS security policies
- Set up error logging
- Configure email templates
- Test on real devices
- Performance optimization

---

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/name`
2. Make changes and test
3. Commit with clear messages
4. Push to remote
5. Create PR with description

---

**Last Updated:** November 22, 2025

For questions or clarifications, refer to the specific documentation file relevant to your task.

