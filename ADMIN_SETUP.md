# Admin User Setup Documentation

## Overview

This document explains how to define a user as an admin to access the admin page in the Rhythm-IA application.

## How Admin Access Works

The application uses a role-based access control system where users are assigned roles (admin, moderator, curator) in a separate `adminUsers` collection in MongoDB. To access admin pages, a user must:

1. Be registered in the system (have an account via OAuth)
2. Be added to the `adminUsers` collection with an appropriate role
3. Have an active status in the admin system

## Creating the First Admin User

**Important**: The system has a chicken-and-egg problem - only admins can create other admins. To solve this, you need to manually insert the first admin user directly into the database.

### Method 1: Manual Database Insertion (Recommended for First Admin)

1. Connect to your MongoDB database
2. Insert a document into the `adminUsers` collection with the following structure:

```javascript
{
  email: "your-email@example.com",
  name: "Your Name",
  role: "admin",  // Can be 'admin', 'moderator', or 'curator'
  permissions: [],
  createdAt: new Date(),
  updatedAt: new Date(),
  isActive: true,
  createdBy: "system"  // For the first admin
}
```

### Method 2: Using the API (For Subsequent Admins)

Once you have at least one admin user, you can use the admin interface or API to add more admins:

1. Sign in with an existing admin account
2. Navigate to `/admin/manage-admins`
3. Use the "Add Admin" form to add new administrators

Or use the API directly:

```bash
curl -X POST http://localhost:3000/api/admin/manage-admins \
  -H "Content-Type: application/json" \
  -d '{
    "email": "new-admin@example.com",
    "name": "New Admin",
    "role": "admin"
  }'
```

## Admin Roles

The system supports three admin roles:

- **admin**: Full administrative privileges
- **moderator**: Moderate content and user interactions
- **curator**: Manage music curation and related tasks

## Verification

To check if a user has admin privileges, you can use the API endpoint:

```bash
curl http://localhost:3000/api/admin/check-permission?email=user@example.com
```

## Security Considerations

1. **Never** manually add users to the main `users` collection - they must register through OAuth
2. Only users who exist in the main `users` collection can be made admins
3. The system validates that only admins can manage other admin accounts
4. Admins cannot modify their own admin role to prevent accidental lockouts

## Troubleshooting

### Issue: "Only admins can create admin users"

- **Cause**: No existing admin users in the system
- **Solution**: Manually insert the first admin user into the database as described above

### Issue: User exists but can't be made admin

- **Cause**: The user must first sign in to the system via OAuth to create their account
- **Solution**: Have the user sign in at least once before adding them as an admin

## Accessing Admin Pages

Once a user is defined as an admin, they can access the following admin pages:

- `/admin` - Main admin dashboard
- `/admin/manage-admins` - Manage other admin users
- `/admin/music-curation` - Music curation tools
- `/admin/conversion-audit` - Conversion audit logs
- Other admin-specific routes

The system will automatically check admin permissions when accessing these pages and redirect non-admins appropriately.
