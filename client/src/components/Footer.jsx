// =============================================================
//  Footer – compact brand + short note (demo style)
// =============================================================
import Brand from './Brand';

export default function Footer({ note = 'Secure Razorpay checkout · instant PDF downloads.' }) {
  return (
    <footer className="site-footer" aria-label="Bharty Reads footer">
      <div className="container footer-inner">
        <Brand compact />
        <p style={{ margin: 0 }}>{note}</p>
      </div>
    </footer>
  );
}
