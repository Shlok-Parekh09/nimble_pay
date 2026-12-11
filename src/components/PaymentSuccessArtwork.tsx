export default function PaymentSuccessArtwork() {
  return (
    <span aria-hidden="true" className="relative mx-auto block aspect-[216/192] w-44 overflow-hidden rounded-3xl bg-[#f8f8fc] sm:w-48">
      <img src="/nimble-payment-success-reference.png" alt="" width={460} height={900}
        className="pointer-events-none absolute h-auto max-w-none select-none"
        style={{ width: `${460 / 216 * 100}%`, left: `${-122 / 216 * 100}%`, top: `${-244 / 192 * 100}%` }} />
    </span>
  );
}
