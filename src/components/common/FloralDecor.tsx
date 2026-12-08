import corner from "@/assets/dashboard/floral-corner.webp";
import branch from "@/assets/dashboard/blossom-branch.webp";

/**
 * Background flowers and maroon bands from the design.
 * Purely decorative, never receives pointer events.
 */
export default function FloralDecor() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[56.25rem] max-h-full overflow-hidden lg:max-[1439px]:h-full">
      <img src={corner} alt="" className="absolute -left-8 -top-12 w-32 rotate-[-6deg] sm:w-48 lg:w-60" />
      <img src={corner} alt="" className="absolute -right-6 -top-14 w-28 scale-x-[-1] sm:w-40 lg:w-52" />
      <img
        src={branch}
        alt=""
        className="absolute -left-24 top-72 hidden w-[35rem] opacity-80 lg:block lg:max-[1439px]:w-[28rem]"
      />
      <div className="absolute left-0 top-[32.5rem] hidden h-24 w-72 -skew-y-6 rounded-r-md bg-brand lg:block lg:max-[1439px]:hidden" />
      <div className="absolute left-0 top-[37.5rem] hidden h-24 w-64 -skew-y-6 rounded-r-md bg-brand-soft lg:block lg:max-[1439px]:hidden" />
    </div>
  );
}
