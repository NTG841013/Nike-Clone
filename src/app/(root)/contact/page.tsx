import React from "react";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import ContactForm from "@/components/ContactForm";

export default function ContactPage() {
    return (
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            {/* Hero Section */}
            <section className="mb-12 text-center">
                <h1 className="mb-4 text-heading-1 text-dark-900">Contact Us</h1>
                <p className="mx-auto max-w-2xl text-lead text-dark-700">
                    Have a question or need assistance? We're here to help you find your perfect fit.
                </p>
            </section>

            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
                {/* Contact Information */}
                <section>
                    <h2 className="mb-6 text-heading-3 text-dark-900">Get in Touch</h2>

                    <div className="space-y-6">
                        {/* Email */}
                        <div className="flex items-start gap-4">
                            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-dark-900">
                                <Mail className="h-6 w-6 text-light-100" />
                            </div>
                            <div>
                                <h3 className="mb-1 text-body-medium text-dark-900">Email</h3>
                                <p className="text-body text-dark-700">support@nike.com</p>
                                <p className="text-caption text-dark-700">We'll respond within 24 hours</p>
                            </div>
                        </div>

                        {/* Phone */}
                        <div className="flex items-start gap-4">
                            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-dark-900">
                                <Phone className="h-6 w-6 text-light-100" />
                            </div>
                            <div>
                                <h3 className="mb-1 text-body-medium text-dark-900">Phone</h3>
                                <p className="text-body text-dark-700">1-800-806-6453</p>
                                <p className="text-caption text-dark-700">Mon-Fri, 7:00 AM - 7:00 PM EST</p>
                            </div>
                        </div>

                        {/* Address */}
                        <div className="flex items-start gap-4">
                            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-dark-900">
                                <MapPin className="h-6 w-6 text-light-100" />
                            </div>
                            <div>
                                <h3 className="mb-1 text-body-medium text-dark-900">Address</h3>
                                <p className="text-body text-dark-700">
                                    One Bowerman Drive
                                    <br />
                                    Beaverton, OR 97005
                                    <br />
                                    United States
                                </p>
                            </div>
                        </div>

                        {/* Hours */}
                        <div className="flex items-start gap-4">
                            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-dark-900">
                                <Clock className="h-6 w-6 text-light-100" />
                            </div>
                            <div>
                                <h3 className="mb-1 text-body-medium text-dark-900">Business Hours</h3>
                                <div className="text-body text-dark-700">
                                    <p>Monday - Friday: 7:00 AM - 7:00 PM EST</p>
                                    <p>Saturday: 9:00 AM - 5:00 PM EST</p>
                                    <p>Sunday: Closed</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* FAQ Link */}
                    <div className="mt-8 rounded-xl border border-light-300 bg-light-100 p-6">
                        <h3 className="mb-2 text-body-medium text-dark-900">Before You Contact Us</h3>
                        <p className="mb-4 text-body text-dark-700">
                            Many common questions are answered in our FAQ section.
                        </p>
                        <a
                            href="#"
                            className="inline-block text-body-medium text-dark-900 underline underline-offset-2 hover:text-dark-700"
                        >
                            View FAQ →
                        </a>
                    </div>
                </section>

                {/* Contact Form */}
                <section>
                    <h2 className="mb-6 text-heading-3 text-dark-900">Send Us a Message</h2>
                    <ContactForm />
                </section>
            </div>

            {/* Help Topics */}
            <section className="mt-16">
                <h2 className="mb-8 text-center text-heading-2 text-dark-900">How Can We Help?</h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        {
                            title: "Orders & Shipping",
                            description: "Track your order or learn about shipping options",
                        },
                        {
                            title: "Returns & Exchanges",
                            description: "Start a return or exchange within 30 days",
                        },
                        {
                            title: "Product Information",
                            description: "Get details about sizing, materials, and care",
                        },
                        {
                            title: "Account Support",
                            description: "Manage your account and preferences",
                        },
                    ].map((topic, i) => (
                        <div
                            key={i}
                            className="rounded-xl border border-light-300 bg-light-100 p-6 transition hover:border-dark-500"
                        >
                            <h3 className="mb-2 text-body-medium text-dark-900">{topic.title}</h3>
                            <p className="text-body text-dark-700">{topic.description}</p>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}