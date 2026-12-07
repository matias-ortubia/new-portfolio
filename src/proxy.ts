import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// En Next 16 este archivo se llama proxy.ts (antes middleware.ts).
export default createMiddleware(routing);

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
