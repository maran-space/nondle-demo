import LoginForm from "@/components/auth/login-form"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { openUrl } from '@tauri-apps/plugin-opener'

export function LoginPage() {
  return (
    <div className="h-dvh bg-background flex flex-col relative">
      <header className="w-full px-6 flex items-center justify-between h-16 fixed top-0 left-0">
        <img src="/iso-light.png" className="dark:block hidden size-6" alt="ApeDash Logo" />
        <img src="/iso-dark.png" className="block dark:hidden size-6" alt="ApeDash Logo" />
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Conoce más</Button>
          </DialogTrigger>
          <DialogContent showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>Conoce más</DialogTitle>
              <DialogDescription>
                Accede a la página web para conocer más sobre Nondle Preview y Nondle Online.
              </DialogDescription>
            </DialogHeader>
            <div className='flex justify-between items-center'>
              <Button variant="link" onClick={async () => await openUrl('https://nondle.vercel.app')}>nondle.vercel.app</Button>
              <Button variant="link" onClick={async () => await openUrl('https://marcoanlab.vercel.app')}>marcoan.vercel.app</Button>
            </div>
          </DialogContent>
        </Dialog>
      </header>
      <LoginForm />
      <img src="/bg.png" alt="" className="size-full object-cover"/>
    </div>
  )
}
