import { NextResponse } from "next/server";
export function GET() {
  const response = new NextResponse(null, {
    status: 303,
    headers: { Location: "/auth/login?redirect=%2Fdashboard%2Fvisao-hoje" },
  });
  response.cookies.delete("auth_token");
  return response;
}
