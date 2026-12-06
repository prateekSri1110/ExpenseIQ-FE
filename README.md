# React + Vite

## Authentication API

The frontend expects the Spring API to be available at `http://localhost:8080` by
default. Set `VITE_API_BASE_URL` to override the API origin.

- `POST /api/auth/register` accepts
  `{ "name": "...", "email": "...", "password": "...", "phoneNumber": "..." }`.
  This public endpoint does not require a JWT and does not return one; after
  registration, the frontend returns the user to the login form.
- `POST /api/auth/login` accepts `{ "email": "...", "password": "..." }`. This
  endpoint is public and does not require an existing JWT. On success it returns
  a JWT as `{ "token": "..." }`, `{ "accessToken": "..." }`, or in the backend
  response wrapper at `{ "body": { "accessToken": "..." } }`.
- `POST /logout` is called with the current bearer token when the user logs out.
- Protected transaction endpoints accept the token in
  `Authorization: Bearer <token>`, return transaction arrays in the `body`
  property, and return `401 Unauthorized` for expired or invalid tokens.

The frontend persists the JWT in local storage, attaches it to transaction API
requests, and returns to the login screen when it expires or a protected request
returns `401`. The Spring Security, BCrypt, and JWT-issuing backend must be
implemented in the Spring application; this repository contains only the React
frontend.