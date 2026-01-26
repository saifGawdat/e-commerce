import type { Metadata } from "next";
import { ContactForm } from "./contact-form";
import { Mail, Phone, MapPin, MessageCircle, Clock, Instagram, Facebook } from "lucide-react";
import { siteConfig } from "@/lib/seo.config";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Femlura. We're here to help with any questions about our luxury jewelry collection, custom orders, or general inquiries. Reach us via WhatsApp, email, or phone.",
  keywords: [
    "contact Femlura",
    "jewelry inquiries",
    "custom jewelry orders",
    "jewelry support Egypt",
    "WhatsApp jewelry",
  ],
  alternates: {
    canonical: `${siteConfig.url}/contact`,
  },
  openGraph: {
    type: "website",
    title: "Contact Femlura",
    description: "Get in touch with us. We're here to help with any questions about our jewelry collection.",
    url: `${siteConfig.url}/contact`,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
  },
  twitter: {
    card: "summary",
    title: "Contact Femlura",
    description: "Get in touch with us for any jewelry inquiries.",
    site: siteConfig.twitterHandle,
  },
};

export default function ContactPage() {
  return (
    <div className="pt-24">
      {/* Hero */}
      <section className="bg-champagne-light py-16 md:py-24 text-center">
        <div className="container-luxury">
          <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
            Get in Touch
          </p>
          <h1 className="font-heading text-h1 mb-4">Contact Us</h1>
          <p className="text-gray-600 max-w-xl mx-auto">
            We'd love to hear from you. Whether you have a question about our
            collection, need assistance with an order, or want to discuss a custom
            piece, we're here to help.
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="section-padding bg-white">
        <div className="container-luxury">
          <div className="grid lg:grid-cols-2 gap-16">
            {/* Contact Info */}
            <div>
              <h2 className="font-heading text-h3 mb-8">Get in Touch</h2>

              <div className="space-y-8">
                {/* WhatsApp */}
                <a
                  href="https://wa.me/201234567890"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 group"
                >
                  <div className="w-12 h-12 border border-gold flex items-center justify-center flex-shrink-0 group-hover:bg-gold transition-colors">
                    <MessageCircle className="w-5 h-5 text-gold group-hover:text-black transition-colors" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">WhatsApp</h3>
                    <p className="text-gray-600 text-sm">
                      Chat with us for quick assistance
                    </p>
                    <p className="text-gold group-hover:underline">
                      +20 123 456 7890
                    </p>
                  </div>
                </a>

                {/* Email */}
                <a
                  href="mailto:hello@femlura.com"
                  className="flex items-start gap-4 group"
                >
                  <div className="w-12 h-12 border border-gold flex items-center justify-center flex-shrink-0 group-hover:bg-gold transition-colors">
                    <Mail className="w-5 h-5 text-gold group-hover:text-black transition-colors" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">Email</h3>
                    <p className="text-gray-600 text-sm">
                      We'll respond within 24 hours
                    </p>
                    <p className="text-gold group-hover:underline">
                      hello@femlura.com
                    </p>
                  </div>
                </a>

                {/* Phone */}
                <a href="tel:+201234567890" className="flex items-start gap-4 group">
                  <div className="w-12 h-12 border border-gold flex items-center justify-center flex-shrink-0 group-hover:bg-gold transition-colors">
                    <Phone className="w-5 h-5 text-gold group-hover:text-black transition-colors" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">Phone</h3>
                    <p className="text-gray-600 text-sm">
                      Call us during business hours
                    </p>
                    <p className="text-gold group-hover:underline">
                      +20 123 456 7890
                    </p>
                  </div>
                </a>

                {/* Address */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 border border-gold flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">Visit Us</h3>
                    <p className="text-gray-600 text-sm">Our showroom location</p>
                    <p className="text-gray-800">
                      123 Luxury Avenue
                      <br />
                      Zamalek, Cairo, Egypt
                    </p>
                  </div>
                </div>

                {/* Business Hours */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 border border-gold flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">Business Hours</h3>
                    <div className="text-gray-600 text-sm space-y-1">
                      <p>Saturday - Thursday: 10:00 AM - 9:00 PM</p>
                      <p>Friday: 2:00 PM - 9:00 PM</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social Links */}
              <div className="mt-10 pt-8 border-t border-gray-100">
                <h3 className="font-medium mb-4">Follow Us</h3>
                <div className="flex items-center gap-3">
                  <a
                    href="https://instagram.com/femlura"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 border border-gray-200 flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a
                    href="https://facebook.com/femlura"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 border border-gray-200 flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
                    aria-label="Facebook"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div>
              <h2 className="font-heading text-h3 mb-8">Send a Message</h2>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
