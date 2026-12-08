import { useSiteSettings } from '../hooks/useSiteSettings'
import { whatsappLink } from '../utils/iletisim'
import './WhatsAppButton.css'

function WhatsAppButton() {
  const ayar = useSiteSettings()
  const link = whatsappLink(ayar.contact_whatsapp, 'Merhaba, YaylaTadı kataloğundan yazıyorum.')

  if (!link) return null

  return (
    <a
      className="wa-dugme"
      href={link}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp ile yazın"
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.900 11.900 0 0 0 4.600 4c1.700.7 2.400.8 3.300.6a2.700 2.700 0 0 0 1.800-1.300 2.200 2.200 0 0 0 .2-1.300c-.1-.1-.3-.2-.5-.3Z"
        />
      </svg>
      <span>WhatsApp</span>
    </a>
  )
}

export default WhatsAppButton
