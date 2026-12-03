import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";
import { dashboardHandlers } from "./dashboard.handlers";

export const worker = setupWorker(...handlers, ...dashboardHandlers);
