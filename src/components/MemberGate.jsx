import { useNavigate } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { Button, Modal } from './ui'

/**
 * Small pop-up for anything that needs an approved member.
 * It never opens the member settings page.
 */
export default function MemberGate({ open, onClose, onSignIn, title, message }) {
  const navigate = useNavigate()

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title || 'You need to be a member'}
      size="sm"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-500/15">
          <Lock className="h-5 w-5 text-accent-300" aria-hidden="true" />
        </span>
        <p className="text-sm leading-6 text-slate-300">
          {message ||
            'This part of the site is for approved Nexus members only. Sign in with your school account, or register to join the club.'}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          onClick={() => {
            onClose()
            navigate('/register')
          }}
        >
          Register
        </Button>
        <Button
          variant="outlineDark"
          onClick={() => {
            onClose()
            onSignIn?.()
          }}
        >
          Sign in
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  )
}
