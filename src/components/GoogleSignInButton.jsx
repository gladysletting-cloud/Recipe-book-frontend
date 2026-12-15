import { useEffect, useRef } from "react";

export default function GoogleSignInButton({ onSuccess, onError }) {
  const buttonContainerRef = useRef(null);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const hasRealClientId =
    Boolean(clientId) && !clientId.startsWith("your-google-oauth");

  useEffect(() => {
    if (!hasRealClientId) {
      return;
    }

    function initializeGoogleSignIn() {
      if (!window.google || !buttonContainerRef.current) {
        return;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response.credential) {
            onSuccess(response.credential);
          } else {
            onError?.("Google sign-in did not return a credential.");
          }
        },
      });

      window.google.accounts.id.renderButton(buttonContainerRef.current, {
        theme: "outline",
        size: "large",
        width: "100%",
      });
    }

    if (document.getElementById("google-gsi-sdk")) {
      initializeGoogleSignIn();
      return;
    }

    const script = document.createElement("script");
    script.id = "google-gsi-sdk";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogleSignIn;
    document.body.appendChild(script);
  }, [clientId, hasRealClientId, onSuccess, onError]);

  if (hasRealClientId) {
    return <div ref={buttonContainerRef} className="flex justify-center" />;
  }

  return (
    <button
      type="button"
      onClick={() => onSuccess("mock-google-cook@gmail.com")}
      className="flex w-full items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
    >
      <span aria-hidden="true" className="font-bold text-orange-600">
        G
      </span>
      Continue with Google
    </button>
  );
}