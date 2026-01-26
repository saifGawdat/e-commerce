export const dynamic = "force-dynamic";

import prisma from "@/lib/prisma";
import { Mail, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeleteSubscriberButton } from "./delete-button";

async function getSubscribers() {
  return prisma.newsletterSubscriber.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export default async function NewsletterPage() {
  const subscribers = await getSubscribers();

  // Generate CSV data
  const csvContent = [
    "Email,Subscribed Date",
    ...subscribers.map(
      (s) => `${s.email},${new Date(s.createdAt).toISOString()}`
    ),
  ].join("\n");

  const csvDataUri = `data:text/csv;charset=utf-8,${encodeURIComponent(csvContent)}`;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-heading">Newsletter Subscribers</h1>
          <p className="text-gray-500 mt-1">
            Manage email subscribers ({subscribers.length} subscribers)
          </p>
        </div>
        {subscribers.length > 0 && (
          <Button asChild variant="outline">
            <a href={csvDataUri} download="newsletter-subscribers.csv">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </a>
          </Button>
        )}
      </div>

      {/* Subscribers Table */}
      {subscribers.length > 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subscribed Date
                </th>
                <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {subscribers.map((subscriber) => (
                <tr key={subscriber.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span>{subscriber.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(subscriber.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end">
                      <DeleteSubscriberButton
                        subscriberId={subscriber.id}
                        email={subscriber.email}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <Mail className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No subscribers yet</h3>
          <p className="text-gray-500">
            Newsletter subscribers will appear here when they sign up.
          </p>
        </div>
      )}
    </div>
  );
}
