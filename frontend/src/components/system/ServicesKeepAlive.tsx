import { useEffect } from "react";

const BACKEND_HEALTH_URL =
  "https://zenstore-backend-bqd3.onrender.com/health";

const AI_HEALTH_URL =
  "https://zenstore-ai-service.onrender.com/health";

const KEEP_ALIVE_INTERVAL = 5 * 60 * 1000; // 5 minutes

function ServicesKeepAlive() {
  useEffect(() => {
    const pingServices = () => {
      fetch(BACKEND_HEALTH_URL, {
        method: "GET",
        cache: "no-store",
      }).catch(() => {});

      fetch(AI_HEALTH_URL, {
        method: "GET",
        cache: "no-store",
      }).catch(() => {});
    };

    // Wake both services immediately.
    pingServices();

    // Keep both services active while frontend is open.
    const intervalId = window.setInterval(
      pingServices,
      KEEP_ALIVE_INTERVAL
    );

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  return null;
}

export default ServicesKeepAlive;