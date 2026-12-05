import { Mail, MapPin, Phone } from "lucide-react";

const quickLinks = ["عن الشركة", "منتجاتنا", "تقييمات العملاء", "الأسئلة الشائعة"];
const support = ["اتصل بنا", "سياسة المتجر", "الإرجاع والاسترداد"];

/** Maroon footer shared by every dashboard page. */
export default function DashboardFooter() {
  return (
    <footer className="relative z-10 mt-20 lg:max-[1439px]:mt-10 border-t border-gold bg-brand text-white">
      {/* 1024-1439: الأشكال خلف الفوتر وتظهر فوق حافته بشكل بسيط */}
      <div aria-hidden="true" className="pointer-events-none absolute bottom-full left-0 hidden lg:max-[1439px]:block">
        <div className="absolute bottom-0 left-0 h-[1.75rem] w-[15vw] -skew-y-3 rounded-r-md bg-brand-soft" />
        <div className="absolute bottom-0 left-0 h-[2.5rem] w-[9vw] -skew-y-3 rounded-r-md bg-brand" />
      </div>
      <div className="mx-auto grid max-w-[85.5rem] gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:max-[1439px]:gap-6 lg:max-[1439px]:py-8">
        <div className="flex flex-col gap-3">
          <p className="font-ui text-xl font-bold">EVENTS BOX</p>
          <p className="text-sm text-white/85">لكل مناسبة تفاصيلها الخاصة.</p>
        </div>

        <div className="flex flex-col gap-3">
          <p className="font-ui text-lg font-bold">روابط سريعة</p>
          <ul className="flex flex-col gap-2 text-sm text-white/85">
            {quickLinks.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <p className="font-ui text-lg font-bold">خدمة العملاء</p>
          <ul className="flex flex-col gap-2 text-sm text-white/85">
            {support.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <p className="font-ui text-lg font-bold">معلومات الاتصال</p>
          <ul className="flex flex-col gap-3 text-sm text-white/85">
            <li className="flex items-center gap-2">
              <Phone className="size-4" aria-hidden="true" />
              <span className="ltr-text">123-4567</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4" aria-hidden="true" />
              <span className="ltr-text">support@healnature.com</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="size-4" aria-hidden="true" />
              <span className="ltr-text">Wellness Ave, Health City, HC 12345</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15 py-5 lg:max-[1439px]:py-3 text-center text-sm text-white/80">جميع الحقوق محفوظة.</div>
    </footer>
  );
}
