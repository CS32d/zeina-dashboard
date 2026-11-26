import { LayoutDashboard } from "lucide-react";
import { motion } from "motion/react";

export default function OverviewPage() {
  return (
    <section className="flex min-h-dvh items-center justify-center bg-gray-50 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-4 text-center"
      >
        <LayoutDashboard
          className="size-16 text-indigo-600"
          aria-hidden="true"
        />

        <h1 className="text-4xl font-bold text-gray-900">
          Zeina Dashboard
        </h1>

        <p className="text-gray-500">
          Admin dashboard foundation is ready!
        </p>

        <span className="rounded-full bg-green-100 px-4 py-2 text-green-700">
          Ready for development
        </span>
      </motion.div>
    </section>
  );
}
