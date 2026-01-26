export const dynamic = "force-dynamic";

import prisma from "@/lib/prisma";
import { MessageSquare, Mail, Clock, CheckCircle } from "lucide-react";
import { MarkAsReadButton } from "./mark-read-button";

async function getMessages() {
  return prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export default async function MessagesPage() {
  const messages = await getMessages();
  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-heading">Messages</h1>
        <p className="text-gray-500 mt-1">
          Contact form submissions ({unreadCount} unread)
        </p>
      </div>

      {/* Messages List */}
      {messages.length > 0 ? (
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`bg-white rounded-lg border p-6 ${
                message.read ? "border-gray-200" : "border-gold"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    {!message.read && (
                      <span className="w-2 h-2 bg-gold rounded-full" />
                    )}
                    <h3 className="font-medium">{message.subject}</h3>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                    <span className="flex items-center gap-1">
                      <Mail className="w-4 h-4" />
                      {message.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {new Date(message.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700">
                      From: {message.name}
                      {message.phone && ` • ${message.phone}`}
                    </p>
                  </div>
                  <p className="text-gray-600 whitespace-pre-wrap">
                    {message.message}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!message.read && (
                    <MarkAsReadButton messageId={message.id} />
                  )}
                  {message.read && (
                    <span className="flex items-center gap-1 text-sm text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      Read
                    </span>
                  )}
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100">
                <a
                  href={`mailto:${message.email}?subject=Re: ${message.subject}`}
                  className="text-sm text-gold hover:underline"
                >
                  Reply via Email →
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No messages yet</h3>
          <p className="text-gray-500">
            Messages from the contact form will appear here.
          </p>
        </div>
      )}
    </div>
  );
}
