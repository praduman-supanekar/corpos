import { Logo } from "./Header/Logo"
import { Twitter, Linkedin, Github, Dribbble } from "lucide-react"

const socials = [
  { href: "https://twitter.com/", icon: Twitter, label: "Twitter" },
  { href: "https://linkedin.com/", icon: Linkedin, label: "LinkedIn" },
  { href: "https://github.com/", icon: Github, label: "GitHub" },
  { href: "https://dribbble.com/", icon: Dribbble, label: "Dribbble" }
]

export function Footer() {
  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 py-8 px-2 sm:px-4 text-center bg-white/80 dark:bg-black/80">
      <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 justify-center">
          <Logo />
          <span className="text-gray-400 text-sm ml-2">© {new Date().getFullYear()} Nova Agency. All rights reserved.</span>
        </div>
        <div className="flex gap-3 justify-center">
          {socials.map(({ href, icon: Icon, label }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="p-2 rounded-full bg-primary/10 hover:bg-primary/20 transition"
              tabIndex={0}
            >
              <Icon className="w-5 h-5 text-primary" />
            </a>
          ))}
        </div>
      </div>
      <div className="mt-4 text-xs text-gray-400">
        Built with <span className="text-primary font-semibold">React</span> &amp; <span className="text-secondary font-semibold">TailwindCSS</span>
      </div>
    </footer>
  )
}
