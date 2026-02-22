import React from 'react'
import { useNavigate } from 'react-router-dom'
import LoginForm from "@/components/auth/login-form"
import { Button } from "@/components/ui/button"
import { checkBusinessExists } from "@/services/auth-actions"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { openUrl } from '@tauri-apps/plugin-opener'
import { IconBuilding, IconWorld } from '@tabler/icons-react'

export function LoginPage() {
  const navigate = useNavigate()
  const [businessExists, setBusinessExists] = React.useState<boolean | null>(null)

  React.useEffect(() => {
    async function checkBusiness() {
      try {
        await new Promise(resolve => setTimeout(resolve, 0))

        const result = await checkBusinessExists()
        const businessExists = result?.exists || result?.hasBusiness

        if (!businessExists) {
          setBusinessExists(false)
          return
        }
      } catch (error: any) {
        console.warn('[LoginRoute] Error checking business:', error?.message || error)
      }
    }

    checkBusiness()
  }, [navigate])

  if (businessExists === false) {
    return (
      <div className="w-full h-dvh flex items-center justify-center">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconBuilding />
            </EmptyMedia>
            <EmptyTitle>No existe un negocio</EmptyTitle>
            <EmptyDescription>Por favor, contacta con tu administrador para crear un negocio.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    )
  }


  return (
    <div className="h-dvh flex flex-col relative">
      <header className="w-full px-6 flex items-center justify-between h-16 fixed top-0 left-0">
        <img src="/iso-light.png" className="dark:block hidden size-6" alt="ApeDash Logo" />
        <img src="/iso-dark.png" className="block dark:hidden size-6" alt="ApeDash Logo" />
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline"><IconWorld/>Conoce más</Button>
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
      <img src='/bg.png' className='size-full object-cover'/>
    </div>
  )
}
