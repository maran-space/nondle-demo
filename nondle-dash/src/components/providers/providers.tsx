import { QueryProvider } from "./query-provider";
import { ThemeProvider } from "./theme-provider";
import { SessionProvider } from "./session-provider";
import { UserProvider } from "./user-provider";
import { BranchProvider } from "./branch-provider";
import { TooltipProvider } from "../ui/tooltip";

export function Providers({ children }: { children: React.ReactNode }) {
  console.log('🔍 [Providers] Rendering providers')

  return (
    <QueryProvider>
      <TooltipProvider>
        <SessionProvider>
          <UserProvider>
            <BranchProvider>
              <ThemeProvider
                attribute="class"
                defaultTheme="system"
                enableSystem
                disableTransitionOnChange
              >
                {children}
              </ThemeProvider>
            </BranchProvider>
          </UserProvider>
        </SessionProvider>
      </TooltipProvider>
    </QueryProvider>
  );
}
