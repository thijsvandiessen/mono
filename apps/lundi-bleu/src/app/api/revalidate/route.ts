import { revalidateTag } from "next/cache.js";
import { NextResponse } from "next/server.js";

async function revalidate() {
  revalidateTag("site-content", "max");

  await fetch("https://webhooks.datocms.com/lIkDB28WrL/deploy-results", {
    method: "POST",
    body: JSON.stringify({ status: "success" }),
  });

  return NextResponse.json({ revalidated: true });
}

export function POST() {
  return revalidate();
}

export function GET() {
  return revalidate();
}
