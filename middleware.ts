import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

function secret() {
  return new TextEncoder().encode(process.env.AUTH_SECRET || "dev-only-not-for-production");
}

async function sessionFrom(req: NextRequest) {
  const token = req.cookies.get("sa_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return {
      id: String(payload.id || ""),
      role: String(payload.role || "USER"),
      status: String(payload.status || "ACTIVE"),
    };
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await sessionFrom(req);

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (!session || session.status === "SUSPENDED") {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
      }
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (!["MODERATOR", "ADMIN", "OWNER"].includes(session.role)) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Sem permissão" }, { status: 403 });
      }
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  if (["/profile", "/favorites"].includes(pathname) && !session) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/profile", "/favorites"],
};
