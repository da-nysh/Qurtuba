import { getSession } from "../../server/auth.js";

export default function handler(request, response) {
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    response.status(405).json({ error: "Method not allowed." });
    return;
  }

  try {
    const session = getSession(request);
    response.status(200).json({
      authenticated: Boolean(session),
      username: session?.username || "",
    });
  } catch (error) {
    console.error("Site authentication is not configured.", error);
    response.status(500).json({ error: "Site authentication is not configured correctly." });
  }
}
