import React, { useState, useRef, useEffect } from "react";
import { useTranslation } from "../contexts/LanguageContext";
import { Reveal } from "./Reveal";
import emailjs from "@emailjs/browser";
import { db } from "../lib/firebase"; // Import db from your firebase config
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

// Reusable Input Field
const InputField = ({ id, name, label, type = "text", placeholder = "" }) => (
  <div>
    <label
      htmlFor={id}
      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
    >
      {label}
    </label>
    <input
      type={type}
      id={id}
      name={name}
      placeholder={placeholder}
      className="w-full bg-white/80 dark:bg-white/5 backdrop-blur-sm border border-gray-300/70 dark:border-white/10 rounded-xl py-3.5 px-4 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-accent/50 focus:border-gold-accent/30 transition-all duration-300 shadow-sm"
      required
    />
  </div>
);

// Reusable Textarea Field
const TextAreaField = ({ id, name, label, placeholder }) => (
  <div>
    <label
      htmlFor={id}
      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
    >
      {label}
    </label>
    <textarea
      id={id}
      name={name}
      rows={5}
      placeholder={placeholder}
      className="w-full bg-white/80 dark:bg-white/5 backdrop-blur-sm border border-gray-300/70 dark:border-white/10 rounded-xl py-3.5 px-4 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-accent/50 focus:border-gold-accent/30 transition-all duration-300 shadow-sm resize-y min-h-[120px]"
    />
  </div>
);

export function OrderPage() {
  const { t } = useTranslation();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formRef = useRef<HTMLFormElement>(null);

  // Auto-hide success message after 6 seconds
  useEffect(() => {
    if (submitted) {
      const timer = setTimeout(() => setSubmitted(false), 6000);
      return () => clearTimeout(timer);
    }
  }, [submitted]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!formRef.current) return;

    // Collect form data
    const formData = new FormData(formRef.current);
    const data = {
      contact_person: formData.get("contact_person") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      company: formData.get("company") as string,
      shipping_address: formData.get("shipping_address") as string,
      country: formData.get("country") as string,
      coffee_requirements: formData.get("coffee_requirements") as string,
      createdAt: serverTimestamp(),
    };

    try {
      // 1. Send email via EmailJS
      await emailjs.sendForm(
        "service_vtki4xb",
        "template_p1tmmuf",
        formRef.current,
        { publicKey: "fN3STK5_-zDU-9Sn1" }
      );

      // 2. Save to Firestore
      await addDoc(collection(db, "sample_orders"), data);

      // Success
      setSubmitted(true);
      formRef.current.reset();
    } catch (err: any) {
      console.error("Submission error:", err);
      setError(
        err.text ||
          "Failed to send your request. Please try again or contact us directly."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="pt-32 pb-20 md:pt-40 md:pb-32 bg-gradient-to-b from-[#FDFBF7] to-[#f5f3ed] dark:from-[#121212] dark:to-[#0f0f17] transition-colors duration-500 min-h-screen">
      {/* Sticky Success Message */}
      {submitted && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-2xl px-4 animate-in slide-in-from-top-5 fade-in duration-500">
          <div className="bg-green-100/95 dark:bg-green-900/80 border border-green-400 dark:border-green-600 text-green-800 dark:text-green-100 px-6 py-4 rounded-2xl shadow-2xl backdrop-blur-md flex items-center justify-between gap-4">
            <div className="text-center flex-1">
              <p className="font-medium">
                Thank you! Your request has been sent successfully.
              </p>
              <p className="text-sm mt-1 opacity-90">
                Our export team will review it and contact you shortly with a
                proforma invoice.
              </p>
            </div>
            <button
              onClick={() => setSubmitted(false)}
              className="text-green-800 dark:text-green-100 hover:text-green-600 dark:hover:text-green-300 text-xl font-bold"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="container mx-auto px-6">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <Reveal>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">
              Order a Sample
            </h1>
            <p className="mt-5 text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              Fill in your details below and our team will get back to you with
              a proforma invoice.
            </p>
          </Reveal>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Contact Info + Business Hours Column */}
          <Reveal delay={100}>
            <div className="space-y-8">
              {/* Get in Touch Section */}
              <div className="bg-white/70 dark:bg-[#181818]/70 backdrop-blur-md p-8 rounded-3xl shadow-xl border border-gray-200/60 dark:border-white/5">
                <h3 className="font-display text-2xl font-bold text-gray-900 dark:text-white mb-8 pb-4 border-b border-gold-accent/30">
                  {t("contact.getInTouch")}
                </h3>

                <div className="space-y-10">
                  {[
                    {
                      icon: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z",
                      title: t("contact.addressTitle"),
                      content: t("contact.address"),
                    },
                    {
                      icon: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z",
                      title: t("contact.phoneTitle"),
                      content: "+251 911 22 33 44",
                      link: "tel:+251911223344",
                    },
                    {
                      icon: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
                      title: t("contact.emailTitle"),
                      content: "info@deecoffee.com",
                      link: "mailto:info@deecoffee.com",
                    },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-5 group">
                      <div className="bg-gold-accent/10 dark:bg-gold-accent/20 p-4 rounded-2xl text-gold-accent group-hover:scale-110 transition-transform duration-300 shadow-sm">
                        <svg
                          className="w-7 h-7"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d={item.icon}
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white text-lg mb-1">
                          {item.title}
                        </p>
                        {item.link ? (
                          <a
                            href={item.link}
                            className="text-gray-600 dark:text-gray-300 hover:text-gold-accent transition-colors"
                          >
                            {item.content}
                          </a>
                        ) : (
                          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                            {item.content}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Business Hours Section */}
              <div className="bg-[#0f291e] p-8 rounded-3xl shadow-xl text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-bl-full pointer-events-none"></div>
                <h3 className="font-display text-2xl font-bold mb-6 text-gold-accent flex items-center gap-2">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Business Hours
                </h3>
                <ul className="space-y-4 text-sm md:text-base">
                  <li className="flex justify-between border-b border-white/10 pb-2">
                    <span className="font-medium text-gray-300">
                      Weekdays (Mon - Fri)
                    </span>
                    <span className="font-bold">8:30 AM - 5:30 PM</span>
                  </li>
                  <li className="flex justify-between border-b border-white/10 pb-2">
                    <span className="font-medium text-gray-300">Saturday</span>
                    <span className="font-bold">8:30 AM - 12:30 PM</span>
                  </li>
                  <li className="flex justify-between pt-2">
                    <span className="font-medium text-gray-300">Sunday</span>
                    <span className="text-gold-accent font-bold">Closed</span>
                  </li>
                </ul>
              </div>
            </div>
          </Reveal>

          {/* Form Column */}
          <Reveal delay={200}>
            <div className="bg-white/80 dark:bg-[#181818]/80 backdrop-blur-md p-8 md:p-10 rounded-3xl shadow-2xl border border-gray-200/60 dark:border-white/5">
              <h3 className="font-display text-3xl font-bold text-gray-900 dark:text-white mb-8">
                Order a Sample
              </h3>

              <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputField
                    id="contactPerson"
                    name="contact_person"
                    label="Contact Person"
                  />
                  <InputField
                    id="email"
                    name="email"
                    label="Business Email"
                    type="email"
                  />
                  <InputField
                    id="phone"
                    name="phone"
                    label="Phone Number"
                    type="tel"
                  />
                  <InputField
                    id="company"
                    name="company"
                    label="Company / Roastery Name"
                  />
                  <div className="md:col-span-2">
                    <InputField
                      id="shippingAddress"
                      name="shipping_address"
                      label="Shipping Address"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <InputField id="country" name="country" label="Country" />
                  </div>
                  <div className="md:col-span-2">
                    <TextAreaField
                      id="coffeeRequirements"
                      name="coffee_requirements"
                      label="Coffee Requirements (Grade, Quantity, Process)"
                      placeholder="Example: Grade 1 washed Ethiopian, 10 bags of 60kg each, fully natural process..."
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-8 bg-gold-accent text-gray-900 font-bold py-4 px-10 rounded-2xl text-lg hover:brightness-105 hover:shadow-xl hover:shadow-gold-accent/30 transition-all duration-300 transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Sending..." : "Submit Request"}
                </button>

                {error && (
                  <p className="text-red-500 mt-4 text-center text-sm">
                    {error}
                  </p>
                )}
              </form>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
