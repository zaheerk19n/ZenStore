import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router-dom";

import "./index.css";
import { store } from "./redux/store";
import { router } from "./routes/router";
import AuthInitializer from "./components/auth/AuthInitializer";
import ServicesKeepAlive from "./components/system/ServicesKeepAlive";

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <AuthInitializer />
    <ServicesKeepAlive />
    <RouterProvider router={router} />
  </Provider>
);