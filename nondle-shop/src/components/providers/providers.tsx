import { ThemeProvider as NextThemesProvider } from "next-themes"
import { QueryProvider } from "./query-provider";
import { SessionProvider } from "./session-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  console.log('🔍 [Providers] Rendering providers')
  
  return (
    <QueryProvider>
      <SessionProvider>
        <NextThemesProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </NextThemesProvider>
      </SessionProvider>
    </QueryProvider>
  );
}
