import "./globals.css";
import Navbar from "@/components/Navbar";

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  title: "BerDD Terminal | The Number Operating System",
  description: "ระบบบริหารจัดการสินทรัพย์เชิงความเชื่อ (Belief Assets) อย่างเป็นทางการ - สลากกินแบ่ง, เบอร์มงคล, และทะเบียนรถประมูล ระดับความน่าเชื่อถือสูงแบบ Fintech",
  robots: "index, follow",
};

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body className="font-sans antialiased text-slate-200 min-h-screen flex flex-col bg-background">
        {/* Fintech header */}
        <Navbar />
        
        {/* Main terminal dashboard viewport */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6">
          {children}
        </main>

        {/* Bloomberg-style footer ticker */}
        <footer className="border-t border-panel-border bg-panel-header py-3 px-4 text-xs font-mono text-slate-500">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
            <div>
              <span>BERDD BELIEF ASSETS &copy; 2026. THE NUMBER OPERATING SYSTEM. ALL RIGHTS RESERVED.</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-bull-primary animate-pulse"></span>
                SYSTEM ACTIVE (LOCAL_MOCK_FALLBACK)
              </span>
              <span>FEED STATUS: ONLINE</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
