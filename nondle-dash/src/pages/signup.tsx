import React from 'react'
import { useNavigate } from 'react-router-dom'
import { SignupForm } from "@/components/auth/signup-form"
import { Button } from "@/components/ui/button"
import { checkBusinessExists } from "@/services/auth-actions"

export function SignupPage() {
  const navigate = useNavigate()
  const [isChecking, setIsChecking] = React.useState(true)

  React.useEffect(() => {
    async function checkBusiness() {
      try {
        const result = await checkBusinessExists()
        const businessExists = result?.exists || result?.hasBusiness

        if (businessExists) {
          navigate('/login', { replace: true })
          return
        }

        setIsChecking(false)
      } catch (error: any) {
        console.warn('[SignupRoute] Error checking business:', error?.message || error)
        navigate('/login', { replace: true })
      }
    }

    checkBusiness()
  }, [navigate])

  console.log('isChecking:', isChecking)

  if (isChecking) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div>Verificando...</div>
      </div>
    )
  }

  return (
    <div className="h-dvh flex flex-col relative">
      <header className="w-full px-6 flex items-center justify-between h-16 fixed top-0 left-0">
        <img src="/iso-light.png" className="dark:block hidden size-6" alt="ApeDash Logo" />
        <img src="/iso-dark.png" className="block dark:hidden size-6" alt="ApeDash Logo" />
        <Button variant="outline">Soporte</Button>
      </header>
      <SignupForm />
      <img src="/bg.png" alt="" className="size-full object-cover"/>
    </div>
  )
}
