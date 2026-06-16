import './MobileShell.scss'

export default function MobileShell({ children }) {
  return (
    <div className="mobile-shell">
      {children}
    </div>
  )
}