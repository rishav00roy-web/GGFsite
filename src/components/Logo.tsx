/**
 * The GGF mark, redrawn flat from the company logo (the 3D gold poster version) so it stays
 * sharp at nav size and takes one colour: two heavy G's, and an F whose stem is a film strip
 * and whose lower arm is a quill. Replace with the original vector artwork when available.
 */
export default function Logo({ className = "", title = "GGF" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 296 100" className={className} role="img" aria-label={title}>
      <g transform="skewX(-8) translate(10 0)">
        <path d="M74.0 29.7A33 33 0 1 0 81.0 52" fill="none" stroke="currentColor" strokeWidth="24"/>
        <path d="M50 44h43.0v16H50z" fill="currentColor"/>
        <path d="M160.0 29.7A33 33 0 1 0 167.0 52" fill="none" stroke="currentColor" strokeWidth="24"/>
        <path d="M136 44h43.0v16H136z" fill="currentColor"/>
        <path d="M186 5h30v90h-30zM197 10h8v5.5h-8zM197 20h8v5.5h-8zM197 30h8v5.5h-8zM197 40h8v5.5h-8zM197 50h8v5.5h-8zM197 60h8v5.5h-8zM197 70h8v5.5h-8zM197 80h8v5.5h-8zM197 90h8v5.5h-8z" fill="currentColor" fillRule="evenodd"/>
        <path d="M216 5H272L266 27H216z" fill="currentColor"/>
        <path d="M217 95C226 62 248 42 284 32C278 46 271 53 260 58L274 57C262 70 248 75 236 77C230 83 227 89 225 95z" fill="currentColor"/>
        <path d="M222 93C234 68 252 50 279 36" fill="none" stroke="var(--bg)" strokeWidth="1.8"/>
      </g>
    </svg>
  );
}
