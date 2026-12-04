import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";
import { dashboardHandlers } from "./dashboard.handlers";
import { sampleHandlers } from "./samples.handlers";

export const worker = setupWorker(...sampleHandlers, ...handlers, ...dashboardHandlers);
