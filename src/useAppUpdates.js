import { useEffect, useState } from "react";

export function useAppUpdates(atMenu) {
  const [pending, setPending] = useState(false);

  useEffect(() => {
    // The standalone HTML has no manifest or service worker.
    if (!import.meta.env.PROD || !navigator.serviceWorker ||
        !document.querySelector('link[rel="manifest"]')) return;

    const workers = navigator.serviceWorker;
    let previous = workers.controller;
    const changed = () => {
      if (previous && workers.controller !== previous) setPending(true);
      previous = workers.controller;
    };
    const registration = workers.register(import.meta.env.BASE_URL + "sw.js", {
      updateViaCache: "none",
    }).catch(() => null);
    const check = async () => {
      if (document.hidden || !navigator.onLine) return;
      const worker = await registration;
      if (worker?.active && !worker.installing) worker.update().catch(() => {});
    };

    workers.addEventListener("controllerchange", changed);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("online", check);
    check();
    return () => {
      workers.removeEventListener("controllerchange", changed);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("online", check);
    };
  }, []);

  useEffect(() => {
    if (pending && atMenu) window.location.reload();
  }, [pending, atMenu]);
}
