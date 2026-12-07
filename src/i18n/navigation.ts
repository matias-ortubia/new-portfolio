import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Wrapping Next's own navigation APIs so links/redirects automatically
// carry the current locale prefix (/es/proyectos vs /en/projects, etc.).
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
