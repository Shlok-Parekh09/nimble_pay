import { isPaymentService } from "@/constants/paymentServices";
import { Button } from "@/components/ui/button";
import { baseApi } from "@/redux/baseApi";
import { startDemoSession } from "@/redux/demoQuery";
import { useAppDispatch } from "@/redux/hook.redux";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";

export default function DemoEntry() {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const started = useRef<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const signedOut = new URLSearchParams(location.search).get("state") === "signed-out";

  useEffect(() => {
    if (signedOut) return;
    const entry = location.key + ":" + attempt;
    if (started.current === entry) return;
    started.current = entry;
    const params = new URLSearchParams(location.search);
    const requested = params.get("next");
    const target = requested && (/^\/user\/(?:overview|send-money|cash-in|cash-out|my-wallet|transaction-history|profile|insights|services|scan|plans|request|help|notifications|language|legal|change-password|forgot-password)$/.test(requested) || requested.startsWith("/user/pay/") && isPaymentService(requested.slice("/user/pay/".length)))
      ? requested : "/user/overview";
    try {
      if (import.meta.env.VITE_BASE_API_URL) throw new Error("Browser-only demo unavailable.");
      startDemoSession();
      dispatch(baseApi.util.resetApiState());
      const destination = target === "/user/plans" && params.get("tab") === "requested" ? target + "?tab=requested" : target;
      navigate(destination, { replace: true });
    } catch {
      setFailed(true);
    }
  }, [attempt, dispatch, location.key, location.search, navigate, signedOut]);

  if (signedOut) return <main className="mx-auto grid min-h-svh max-w-md content-center gap-4 px-5">
    <h1 className="text-2xl font-semibold">Signed out</h1>
    <div><Button asChild><Link to="/" replace>Open wallet</Link></Button></div>
  </main>;

  return (
    <main className="mx-auto grid min-h-svh max-w-md content-center gap-4 px-5">
      <h1 className="text-2xl font-semibold" role={failed ? "alert" : "status"}>{failed ? "Could not open the demo wallet" : "Opening your demo wallet…"}</h1>
      {failed && <><p className="text-muted-foreground">Check that this demo can use browser storage.</p><div><Button onClick={() => { setFailed(false); setAttempt(value => value + 1); }}>Try again</Button></div></>}
    </main>
  );
}
