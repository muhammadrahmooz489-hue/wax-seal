# Wax seal

Login and protected routes with JWT and hashed passwords.

**Topic:** Securing APIs with JWT

Register, login, a protected route and `PUT /update-profile`.

```
mysql -u root -p < database.sql
cp backend/.env.example backend/.env   # then set your own secret
```
```
cd backend && npm install && npm start
cd frontend && npm install && npm start   # second terminal
```

## In simple words
After login the server signs a token. The client sends it back, and the server checks the signature. Passwords are stored as bcrypt hashes. OAuth 2.0 is for letting another service (such as Google) sign a user in; this lab uses only JWT.
