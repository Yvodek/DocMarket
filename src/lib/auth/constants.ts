// Keep shared authentication constants free of Node.js and database imports so
// request proxy code can safely import them.
export const ADMIN_COOKIE_NAME = "dm_admin";
