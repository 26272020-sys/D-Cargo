import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

// Закрывает /carrier для всех, кроме перевозчиков, и /customer — кроме заказчиков.
export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const need = path.startsWith("/carrier") ? "CARRIER" : "CUSTOMER";
  const token = req.cookies.get("dcargo_session")?.value;

  let role: string | null = null;
  if (token && process.env.AUTH_SECRET) {
    try {
      const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.AUTH_SECRET));
      role = payload.role as string;
    } catch {}
  }
  if (role !== need && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/carrier/:path*", "/customer/:path*"] };
