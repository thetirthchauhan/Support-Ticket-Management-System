import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";

export async function GET() {
  const swaggerJson = JSON.parse(readFileSync(join(process.cwd(), "swagger.json"), "utf-8"));
  const html = `<!DOCTYPE html>
<html>
<head>
  <title>API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-bundle.js"></script>
  <script>
    SwaggerUIBundle({
      spec: ${JSON.stringify(swaggerJson)},
      dom_id: '#swagger-ui',
    });
  </script>
</body>
</html>`;
  return new NextResponse(html, { headers: { "Content-Type": "text/html" } });
}
