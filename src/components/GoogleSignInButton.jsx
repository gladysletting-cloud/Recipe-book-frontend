import { useEffect, useRef } from "react";
let initializedClientId = "";

export default function GoogleSignInButton({ onSuccess, onError }) {
  const buttonContainerRef = useRef(null);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const hasRealClientId =
    Boolean(clientId) && !clientId.startsWith("your-google-oauth");
  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
  }, [onSuccess, onError]);
  
  useEffect(() => {
    if (!hasRealClientId) {
      return;
    }

    function initializeGoogleSignIn() {
      if (!window.google || !buttonContainerRef.current) {
        return;
      }

     if (initializedClientId !== clientId) {
  window.google.accounts.id.initialize({
    client_id: clientId,
    callback: (response) => {
      if (response?.credential) {
        onSuccessRef.current?.(response.credential);
      } else {
        onErrorRef.current?.("Google sign-in did not return a credential.");
      }
    },
  });
  initializedClientId = clientId;
}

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