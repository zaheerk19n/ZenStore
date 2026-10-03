import { useEffect } from "react";

const urls = [
  "https://zenstore-backend-bqd3.onrender.com/health",
  "https://zenstore-ai-service.onrender.com/health",
];

const INTERVAL = 5 * 60 * 1000; // 5 minutes

function ServicesKeepAlive() {
  useEffect(() => {
    const pingServices = () => {
      urls.forEach((url) => {
        fetch(url, {
          method: "GET",
          mode: "no-cors",
          cache: "no-store",
        })
          .then(() => {
            console.log(`🚀 Wake request sent: ${url}`);
          })
          .catch((error) => {
            console.error(`❌ Wake request failed: ${url}`, error);
          });
      });
    };

    console.log("🚀 Starting ZenStore wake service...");

    // Wake immediately
    pingServices();

    // Wake every 5 minutes
    const intervalId = window.setInterval(
      pingServices,
      INTERVAL
    );

    return () => {
      window.clearInterval(intervalId);
      console.log("🛑 ZenStore wake service stopped.");
    };
  }, []);

  return null;
}

export default ServicesKeepAlive;