// =============================================================
//  Razorpay checkout script loader (shared helper)
// =============================================================

// Injects https://checkout.razorpay.com/v1/checkout.js exactly once
// and resolves true when window.Razorpay is available.
export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload  = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}
