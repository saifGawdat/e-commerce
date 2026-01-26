"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MapPin, Plus, Pencil, Trash2, X, Check } from "lucide-react";
import { BoxedInput } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const governorates = [
  "Cairo", "Giza", "Alexandria", "Aswan", "Asyut", "Beheira", "Beni Suef",
  "Dakahlia", "Damietta", "Faiyum", "Gharbia", "Ismailia", "Kafr El Sheikh",
  "Luxor", "Matruh", "Minya", "Monufia", "New Valley", "North Sinai",
  "Port Said", "Qalyubia", "Qena", "Red Sea", "Sharqia", "Sohag", "South Sinai", "Suez",
];

const addressSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Phone is required"),
  street: z.string().min(5, "Street address is required"),
  city: z.string().min(2, "City is required"),
  governorate: z.string().min(2, "Governorate is required"),
  postalCode: z.string().optional(),
  isDefault: z.boolean().optional(),
});

type AddressFormData = z.infer<typeof addressSchema>;

interface Address {
  id: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  governorate: string;
  postalCode: string | null;
  isDefault: boolean;
}

interface AddressListProps {
  addresses: Address[];
}

export const AddressList: React.FC<AddressListProps> = ({ addresses }) => {
  const router = useRouter();
  const [isAddingNew, setIsAddingNew] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      isDefault: false,
    },
  });

  const governorateValue = watch("governorate");

  const startEditing = (address: Address) => {
    setEditingId(address.id);
    setIsAddingNew(false);
    reset({
      name: address.name,
      phone: address.phone,
      street: address.street,
      city: address.city,
      governorate: address.governorate,
      postalCode: address.postalCode || "",
      isDefault: address.isDefault,
    });
  };

  const startAdding = () => {
    setIsAddingNew(true);
    setEditingId(null);
    reset({
      name: "",
      phone: "",
      street: "",
      city: "",
      governorate: "",
      postalCode: "",
      isDefault: addresses.length === 0,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setIsAddingNew(false);
    reset();
  };

  const onSubmit = async (data: AddressFormData) => {
    setIsLoading(true);

    try {
      const url = editingId
        ? `/api/customer/addresses/${editingId}`
        : "/api/customer/addresses";
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        toast.error("Failed to save address");
        return;
      }

      toast.success(editingId ? "Address updated" : "Address added");
      setEditingId(null);
      setIsAddingNew(false);
      reset();
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteAddress = async (id: string) => {
    if (!confirm("Are you sure you want to delete this address?")) return;

    try {
      const response = await fetch(`/api/customer/addresses/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        toast.error("Failed to delete address");
        return;
      }

      toast.success("Address deleted");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    }
  };

  const renderForm = () => (
    <form onSubmit={handleSubmit(onSubmit)} className="p-4 border border-gray-200 space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <BoxedInput
          label="Full Name *"
          error={errors.name?.message}
          {...register("name")}
        />
        <BoxedInput
          label="Phone *"
          type="tel"
          error={errors.phone?.message}
          {...register("phone")}
        />
      </div>

      <BoxedInput
        label="Street Address *"
        error={errors.street?.message}
        {...register("street")}
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <BoxedInput
          label="City *"
          error={errors.city?.message}
          {...register("city")}
        />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Governorate *
          </label>
          <Select
            value={governorateValue}
            onValueChange={(value) => setValue("governorate", value)}
          >
            <SelectTrigger error={errors.governorate?.message}>
              <SelectValue placeholder="Select governorate" />
            </SelectTrigger>
            <SelectContent>
              {governorates.map((gov) => (
                <SelectItem key={gov} value={gov}>
                  {gov}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.governorate && (
            <p className="mt-1.5 text-sm text-red-500">{errors.governorate.message}</p>
          )}
        </div>
      </div>

      <BoxedInput
        label="Postal Code (optional)"
        {...register("postalCode")}
      />

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          className="w-4 h-4"
          {...register("isDefault")}
        />
        <span className="text-sm">Set as default address</span>
      </label>

      <div className="flex gap-3">
        <Button type="submit" isLoading={isLoading}>
          {editingId ? "Update Address" : "Add Address"}
        </Button>
        <Button type="button" variant="outline" onClick={cancelEdit}>
          Cancel
        </Button>
      </div>
    </form>
  );

  return (
    <div className="space-y-4">
      {addresses.length === 0 && !isAddingNew ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
            <MapPin className="w-6 h-6 text-gray-400" />
          </div>
          <p className="text-gray-600 mb-4">No addresses saved yet</p>
        </div>
      ) : (
        addresses.map((address) =>
          editingId === address.id ? (
            <div key={address.id}>{renderForm()}</div>
          ) : (
            <div
              key={address.id}
              className="p-4 border border-gray-100 flex items-start justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium">{address.name}</p>
                  {address.isDefault && (
                    <span className="px-2 py-0.5 bg-gold/10 text-gold text-xs font-medium rounded">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600">{address.phone}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {address.street}
                  <br />
                  {address.city}, {address.governorate}
                  {address.postalCode && ` ${address.postalCode}`}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => startEditing(address)}
                  className="p-2 text-gray-400 hover:text-black transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteAddress(address.id)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )
        )
      )}

      {isAddingNew ? (
        renderForm()
      ) : (
        <button
          onClick={startAdding}
          className="w-full p-4 border border-dashed border-gray-300 text-gray-600 hover:border-black hover:text-black transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add New Address
        </button>
      )}
    </div>
  );
};
