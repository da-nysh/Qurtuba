import { createSessionCookie, verifySitePassword } from "../../server/auth.js";

function sendJson(response, statusCode, value) {
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.status(statusCode).json(value);
}

export default function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    sendJson(response, 405, { error: "Method not allowed." });
    return;
  }

  try {
    if (!verifySitePassword(request.body?.password)) {
      sendJson(response, 401, { error: "Incorrect password." });
      return;
    }

    response.setHeader("Set-Cookie", createSessionCookie());
    sendJson(response, 200, { authenticated: true });
  } catch (error) {
    console.error("Site login is not configured.", error);
    sendJson(response, 500, { error: "Site authentication is not configured correctly." });
  }
}
