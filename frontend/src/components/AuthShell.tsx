import Link from 'next/link';

/** Minimal chrome shared by the sign-in and sign-up pages. */
export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center pt-8 px-4">
      <Link href="/home" className="mb-6">
        <span className="text-3xl font-bold italic text-black">amazon<span className="text-[#FF9900]">clone</span></span>
      </Link>

      {children}

      <footer className="mt-10 py-6 w-full border-t border-[#EEE] bg-gradient-to-t from-gray-50 to-white flex flex-col items-center gap-4">
        <div className="flex gap-6 text-xs text-[#007185]">
          <span>Conditions of Use</span>
          <span>Privacy Notice</span>
          <span>Help</span>
        </div>
        <p className="text-[10px] text-gray-500">© {new Date().getFullYear()} AmazonClone, a demo project</p>
      </footer>
    </div>
  );
}
