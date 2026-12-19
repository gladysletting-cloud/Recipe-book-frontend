import { useEffect, useState } from "react";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  "https://recipe-book-backend-4npn.onrender.com"
).replace(/\/+$/, "");
const PRESETS = [20, 50, 100, 200];

export default function TipCreatorMpesa({
  recipeId,
  recipeTitle = "Recipe",
  creatorName = "Creator",
}) {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [amount, setAmount] = useState(50);
  const [status, setStatus] = useState("idle");
  const [checkoutId, setCheckoutId] = useState("");
  const [receiptNumber, setReceiptNumber] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState({
    total_tips_kes: 0,
    completed_count: 0,
  });

  async function loadSummary() {
    if (recipeId == null) return;
    try {
      const res = await fetch(`${API_BASE_URL}/mpesa/tips/${recipeId}/summary`);
      if (res.ok) setSummary(await res.json());
    } catch {}
  }

  useEffect(() => {
    loadSummary();
  }, [recipeId]);

  useEffect(() => {
    if (!checkoutId || status !== "pending") return;

    const id = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/mpesa/payments/${checkoutId}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.status === "completed") {
          setStatus("completed");
          setReceiptNumber(data.mpesa_receipt_number || "");
          setMessage(data.result_desc || "Tip received.");
          clearInterval(id);
          loadSummary();
        } else if (data.status === "failed") {
          setStatus("failed");
          setMessage(data.result_desc || "Tip cancelled or failed.");
          clearInterval(id);
        }
      } catch {
        setMessage("Unable to check tip status right now.");
      }
    }, 3000);

    return () => clearInterval(id);
  }, [checkoutId, status]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setStatus("idle");
    setReceiptNumber("");
    setMessage("");

    try {
      const res = await fetch(`${API_BASE_URL}/mpesa/stkpush`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone_number: phoneNumber.trim(),
          amount: Number(amount),
          recipe_id: recipeId ?? null,
          creator_name: creatorName,
          account_reference: recipeId != null ? `TIP-${recipeId}` : "RecipeTip",
          transaction_desc: `Tip ${recipeTitle}`.slice(0, 13),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("failed");
        setMessage(data.detail || "Failed to send M-Pesa prompt.");
        return;
      }
      setCheckoutId(data.checkout_request_id);
      setStatus("pending");
      setMessage(
        data.result_desc || "Check your phone and enter your M-Pesa PIN."
      );
    } catch {
      setStatus("failed");
      setMessage("Network error while reaching the payment server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md rounded-xl border border-neutral-800 bg-neutral-950 p-6 text-white">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold">Tip {creatorName}</h3>
          <p className="text-xs text-neutral-400">For: {recipeTitle}</p>
        </div>
        {recipeId != null && (
          <div className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-right text-xs">
            <div className="font-semibold text-green-400">
              KES {summary.total_tips_kes}
            </div>
            <div className="text-neutral-400">{summary.completed_count} tips</div>
          </div>
        )}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setAmount(preset)}
            className={`rounded-lg border px-3 py-1 text-xs font-medium ${
              Number(amount) === preset
                ? "border-green-500 bg-green-600/20 text-green-300"
                : "border-neutral-700 bg-neutral-900 text-neutral-300"
            }`}
          >
            KES {preset}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="tel"
          required
          placeholder="0712345678 or 254712345678"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white"
        />
        <input
          type="number"
          min="1"
          step="1"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white"
        />
        <button
          type="submit"
          disabled={loading || status === "pending"}
          className="w-full rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading
            ? "Sending prompt..."
            : status === "pending"
            ? "Waiting for PIN..."
            : `Send KES ${amount || 0} Tip`}
        </button>
      </form>

      {message && (
        <div className="mt-4 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm">
          <p>{message}</p>
          {receiptNumber && (
            <p className="mt-1 text-xs font-semibold text-green-400">
              Receipt: {receiptNumber}
            </p>
          )}
        </div>
      )}
    </div>
  );
}