export { externalOriginTable } from "./external-origin"
// App-owned identity/session infrastructure only. Commerce owns trading data.
export * from "./auth"
export * from "./restaurant"
export * from "./hospitality"
export * from "./experience"
import { userTable } from "./auth"
export type User = typeof userTable.$inferSelect
export type UserRow = User
export { platformServiceTable } from "./platform-service";
