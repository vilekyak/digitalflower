// components/PricingModal.tsx
export type Plan = "pro" | "max";

export default function PricingModal({
  open,
  onClose,
  onChoose,
}: {
  open: boolean;
  onClose: () => void;
  onChoose: (plan: Plan) => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-[min(1000px,94vw)] rounded-3xl bg-slate-900 text-white p-6 md:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Plans that grow with you</h2>
          <p className="text-slate-300 mt-1">Choose the plan that fits your usage.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {/* Pro */}
          <div className="rounded-2xl bg-slate-800/60 border border-slate-700 p-6">
            <div className="text-lg font-semibold">Pro</div>
            <div className="text-3xl mt-2 font-bold">USD 17<span className="text-base font-medium">/mo</span></div>
            <div className="text-slate-300 text-sm mt-1">billed annually</div>
            <ul className="mt-4 space-y-2 text-sm text-slate-200">
              <li>• Everything in Free</li>
              <li>• Priority usage</li>
              <li>• Projects & document organization</li>
              <li>• <span className="font-semibold">AI button access: Limited</span> (fair-use cap per day)</li>
              <li>• All other features unlocked</li>
            </ul>
            <button
              onClick={() => onChoose("pro")}
              className="mt-6 w-full rounded-xl bg-white text-slate-900 font-semibold py-2.5 hover:bg-slate-100"
            >
              Get Pro
            </button>
          </div>

          {/* Max */}
          <div className="rounded-2xl bg-gradient-to-b from-indigo-700 to-indigo-500 p-6 shadow-xl border border-indigo-400/30">
            <div className="text-lg font-semibold">Max</div>
            <div className="text-3xl mt-2 font-bold">From USD 100<span className="text-base font-medium">/mo</span></div>
            <div className="text-indigo-100 text-sm mt-1">billed monthly</div>
            <ul className="mt-4 space-y-2 text-sm text-indigo-50">
              <li>• Everything in Pro</li>
              <li>• Higher output limits</li>
              <li>• Priority at peak times</li>
              <li>• <span className="font-semibold">AI button access: Unlimited</span></li>
              <li>• Early access to advanced features</li>
            </ul>
            <button
              onClick={() => onChoose("max")}
              className="mt-6 w-full rounded-xl bg-white text-indigo-900 font-semibold py-2.5 hover:bg-indigo-50"
            >
              Get Max
            </button>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            className="px-4 py-2 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
