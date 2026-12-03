import { Mail, MapPin, Phone } from "lucide-react";

const quickLinks = ["عن الشركة", "منتجاتنا", "تقييمات العملاء", "الأسئلة الشائعة"];
const support = ["اتصل بنا", "سياسة المتجر", "الإرجاع والاسترداد"];

/** Maroon footer shared by every dashboard page. */
export default function DashboardFooter() {
  return (
    <footer className="relative z-10 mt-20 border-t border-gold bg-brand text-white">
      <div className="mx-auto grid max-w-[1368px] gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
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

      <div className="border-t border-white/15 py-5 text-center text-sm text-white/80">جميع الحقوق محفوظة.</div>
    </footer>
  );
}
