import { useEffect } from "react";

const SERVICE_URLS = [
  "https://zenstore-backend-bqd3.onrender.com/health",
  "https://zenstore-ai-service.onrender.com/health",
];

const KEEP_ALIVE_INTERVAL = 5 * 60 * 1000; // 5 minutes

function ServicesKeepAlive() {
  useEffect(() => {
    console.log("🔥 ServicesKeepAlive MOUNTED");

    const pingServices = () => {
      console.log("🚀 Pinging ZenStore services...");

      SERVICE_URLS.forEach((url) => {
        fetch(url, {
          method: "GET",
          mode: "no-cors",
          cache: "no-store",
        })
          .then(() => {
            console.log(`✅ Wake request sent: ${url}`);
          })
          .catch((error) => {
            console.error(
              `❌ Wake request failed: ${url}`,
              error
            );
          });
      });
    };

    // Wake services immediately
    pingServices();

    // Keep services active every 5 minutes
    const intervalId = window.setInterval(
      pingServices,
      KEEP_ALIVE_INTERVAL
    );

    return () => {
      window.clearInterval(intervalId);
      console.log("🛑 ServicesKeepAlive UNMOUNTED");
    };
  }, []);

  return null;
}

export default ServicesKeepAlive;