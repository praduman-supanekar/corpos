import { useState } from "react"
import { SEO } from "../components/SEO"
import { AnimatedSection } from "../components/AnimatedSection"

/**
 * Simple email validation.
 */
function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

/**
 * ContactPage provides a contact form and agency details.
 * Responsive layout and accessible form.
 */
export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" })
  const [errors, setErrors] = useState<{ [k: string]: string }>({})
  const [submitted, setSubmitted] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: "" })
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const newErrors: typeof errors = {}
    if (!form.name) newErrors.name = "Name is required."
    if (!form.email) newErrors.email = "Email is required."
    else if (!validateEmail(form.email)) newErrors.email = "Please enter a valid email."
    if (!form.message) newErrors.message = "Message is required."
    setErrors(newErrors)
    if (Object.keys(newErrors).length === 0) {
      setSubmitted(true)
      setForm({ name: "", email: "", message: "" })
    }
  }

  return (
    <>
      <SEO
        title="Contact – Nova Agency"
        description="Get in touch with Nova Agency. We're here to help you elevate your brand and answer your questions."
      />
      <section className="container mx-auto py-12 sm:py-16 md:py-20">
        <AnimatedSection>
          <h1 className="text-3xl sm:text-4xl font-bold mb-8 text-center">Contact Us</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <form
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-8 flex flex-col gap-4"
              onSubmit={handleSubmit}
              noValidate
            >
              <label className="font-medium">
                Name
                <input
                  type="text"
                  name="name"
                  className={`mt-1 block w-full rounded-lg border px-4 py-2 bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-primary outline-none transition ${
                    errors.name ? "border-red-500" : ""
                  }`}
                  value={form.name}
                  onChange={handleChange}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  required
                />
                {errors.name && (
                  <span id="name-error" className="text-red-500 text-xs">
                    {errors.name}
                  </span>
                )}
              </label>
              <label className="font-medium">
                Email
                <input
                  type="email"
                  name="email"
                  className={`mt-1 block w-full rounded-lg border px-4 py-2 bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-primary outline-none transition ${
                    errors.email ? "border-red-500" : ""
                  }`}
                  value={form.email}
                  onChange={handleChange}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  required
                />
                {errors.email && (
                  <span id="email-error" className="text-red-500 text-xs">
                    {errors.email}
                  </span>
                )}
              </label>
              <label className="font-medium">
                Message
                <textarea
                  name="message"
                  rows={5}
                  className={`mt-1 block w-full rounded-lg border px-4 py-2 bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-primary outline-none transition ${
                    errors.message ? "border-red-500" : ""
                  }`}
                  value={form.message}
                  onChange={handleChange}
                  aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? "message-error" : undefined}
                  required
                />
                {errors.message && (
                  <span id="message-error" className="text-red-500 text-xs">
                    {errors.message}
                  </span>
                )}
              </label>
              <button
                type="submit"
                className="mt-4 px-6 py-3 rounded-full bg-primary text-white font-semibold shadow-lg hover:scale-105 transition-transform"
              >
                Send Message
              </button>
              {submitted && (
                <div className="text-green-600 font-medium mt-2">
                  Thank you! Your message has been sent. We’ll get back to you soon.
                </div>
              )}
            </form>
            <div className="flex flex-col gap-6 justify-center">
              <div>
                <h2 className="text-lg sm:text-xl font-semibold mb-2">Our Office</h2>
                <p>
                  123 Creative Ave, Suite 100<br />
                  San Francisco, CA 94110
                </p>
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-semibold mb-2">Email</h2>
                <a href="mailto:hello@nova.agency" className="text-primary hover:underline">
                  hello@nova.agency
                </a>
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-semibold mb-2">Phone</h2>
                <a href="tel:+1234567890" className="text-primary hover:underline">
                  +1 (234) 567-890
                </a>
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-semibold mb-2">Find Us</h2>
                <div className="rounded-xl overflow-hidden shadow-lg aspect-video">
                  <iframe
                    title="Google Maps"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.019019857726!2d-122.4194151846816!3d37.7749297797597!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8085808c7e6b7b1b%3A0x8e8e8e8e8e8e8e8e!2sSan%20Francisco%2C%20CA!5e0!3m2!1sen!2sus!4v1680000000000!5m2!1sen!2sus"
                    width="100%"
                    height="200"
                    style={{ border: 0 }}
                    allowFullScreen={true}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>
          </div>
        </AnimatedSection>
      </section>
    </>
  )
}
