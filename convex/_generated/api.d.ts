/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as content from "../content.js";
import type * as conversations from "../conversations.js";
import type * as crons from "../crons.js";
import type * as http from "../http.js";
import type * as inquiries from "../inquiries.js";
import type * as mcpBookings from "../mcpBookings.js";
import type * as mcpGrants from "../mcpGrants.js";
import type * as mcpValidators from "../mcpValidators.js";
import type * as owner from "../owner.js";
import type * as stripeWorkshop from "../stripeWorkshop.js";
import type * as workshopCal from "../workshopCal.js";
import type * as workshopEmail from "../workshopEmail.js";
import type * as workshopInbox from "../workshopInbox.js";
import type * as workshopOrders from "../workshopOrders.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  content: typeof content;
  conversations: typeof conversations;
  crons: typeof crons;
  http: typeof http;
  inquiries: typeof inquiries;
  mcpBookings: typeof mcpBookings;
  mcpGrants: typeof mcpGrants;
  mcpValidators: typeof mcpValidators;
  owner: typeof owner;
  stripeWorkshop: typeof stripeWorkshop;
  workshopCal: typeof workshopCal;
  workshopEmail: typeof workshopEmail;
  workshopInbox: typeof workshopInbox;
  workshopOrders: typeof workshopOrders;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  betterAuth: import("@convex-dev/better-auth/_generated/component.js").ComponentApi<"betterAuth">;
};
