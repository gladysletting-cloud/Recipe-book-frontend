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

 if (!hasRealClientId) {
    return (
      <p className="text-center text-xs text-stone-500">
        Google sign-in is not configured in this environment.
      </p>
    );
  }

  return <div ref={buttonContainerRef} className="flex justify-center" />;
}