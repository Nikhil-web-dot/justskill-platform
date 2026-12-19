# Super Admin access

The live admin directory is available only to a signed-in database account with the `admin` role. The API checks the role on every request and does not return passwords or authentication secrets.

To create or update the Super Admin account, set these values in `backend/.env`:

```dotenv
SUPER_ADMIN_EMAIL=your-admin-email@example.com
SUPER_ADMIN_PASSWORD=choose-a-private-password
SUPER_ADMIN_NAME=Super Admin
```

From the `backend` directory, run:

```bash
npm run create-super-admin
```

Then sign in at `/login` with that email and password. The protected dashboard displays member profiles, current work, institute posts, applications, and certificates. The bootstrap command refuses to promote an existing non-admin account.
