import { renderToString } from "react-dom/server";
import App from "./App";
import { allRoutes, getStructuredData, publicRoutes, resolveRoute } from "./routes";

export { allRoutes as routes, publicRoutes };

export function render(path: string, origin = "http://127.0.0.1:4173") {
  const route = resolveRoute(path);
  return {
    html: renderToString(<App path={path} />),
    seo: route.seo,
    structuredData: getStructuredData(route, origin),
    statusCode: route.kind === "not-found" ? 404 : 200,
  };
}
