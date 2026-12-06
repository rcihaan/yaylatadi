import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-ic">
        <img src="/logo.png" alt="YAYLATADI" />
        <p>
          © {new Date().getFullYear()} YAYLATADI. Tüm hakları saklıdır.
        </p>
      </div>
    </footer>
  )
}

export default Footer
