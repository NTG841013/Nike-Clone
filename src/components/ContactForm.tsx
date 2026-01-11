"use client";

import React, { useState } from "react";
import { Send } from "lucide-react";

export default function ContactForm() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1500));

        setIsSubmitted(true);
        setIsSubmitting(false);

        // Reset form after 3 seconds
        setTimeout(() => {
            setIsSubmitted(false);
            setFormData({
                name: "",
                email: "",
                subject: "",
                message: "",
            });
        }, 3000);
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    if (isSubmitted) {
        return (
            <div className="rounded-xl border border-[--color-green] bg-light-100 p-8 text-center">
                <div className="mb-4 flex justify-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[--color-green]">
                        <Send className="h-8 w-8 text-light-100" />
                    </div>
                </div>
                <h3 className="mb-2 text-heading-3 text-dark-900">Message Sent!</h3>
                <p className="text-body text-dark-700">
                    Thank you for contacting us. We'll get back to you within 24 hours.
                </p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div>
                <label htmlFor="name" className="mb-2 block text-caption text-dark-900">
                    Full Name *
                </label>
                <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                    placeholder="John Doe"
                />
            </div>

            {/* Email */}
            <div>
                <label htmlFor="email" className="mb-2 block text-caption text-dark-900">
                    Email Address *
                </label>
                <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                    placeholder="john@example.com"
                />
            </div>

            {/* Subject */}
            <div>
                <label htmlFor="subject" className="mb-2 block text-caption text-dark-900">
                    Subject *
                </label>
                <select
                    id="subject"
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                >
                    <option value="">Select a topic</option>
                    <option value="order">Order & Shipping</option>
                    <option value="return">Returns & Exchanges</option>
                    <option value="product">Product Information</option>
                    <option value="account">Account Support</option>
                    <option value="other">Other</option>
                </select>
            </div>

            {/* Message */}
            <div>
                <label htmlFor="message" className="mb-2 block text-caption text-dark-900">
                    Message *
                </label>
                <textarea
                    id="message"
                    name="message"
                    required
                    value={formData.message}
                    onChange={handleChange}
                    rows={6}
                    className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                    placeholder="Tell us how we can help you..."
                />
            </div>

            {/* Submit Button */}
            <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-dark-900 px-6 py-4 text-body-medium text-light-100 transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isSubmitting ? (
                    <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-light-100 border-t-transparent" />
                        Sending...
                    </>
                ) : (
                    <>
                        <Send className="h-5 w-5" />
                        Send Message
                    </>
                )}
            </button>

            <p className="text-center text-caption text-dark-700">
                By submitting this form, you agree to our Privacy Policy and Terms of Service
            </p>
        </form>
    );
}