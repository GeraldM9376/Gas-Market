# Gas Market - Supabase Database

## Initial setup

1. Create a Supabase project.
2. Open the project's SQL Editor.
3. Open `migrations/0001_initial_schema.sql`.
4. Copy the complete SQL file into the SQL Editor.
5. Review it and execute it once.
6. Keep the project URL and publishable key private in your local environment configuration.

## Local environment

Create `.env.local` in the project root using `.env.example` as a template.

Set:

NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key

Never put a Supabase secret/service-role key in a NEXT_PUBLIC variable or browser code.

## Important security notes

- New auth users receive a customer profile by default.
- Never allow public registration to assign the super_admin role.
- Super admin promotion must be performed through a trusted administrative process.
- Business creation and membership assignment will use validated server-side operations.
- Guest checkout and order tracking will use secure server endpoints.
- M-Pesa payments must only be marked paid after provider verification.
- Do not expose tracking token hashes or delivery code hashes to customers.
- Business data access is restricted using PostgreSQL Row-Level Security.

## Current scope

This migration establishes the initial database foundation.
It does not yet implement checkout, stock deduction, rider assignment,
M-Pesa callbacks, guest order creation, or live tracking.
Those will be implemented as transactional server-side operations.