"use client";

import { UpdateProductInput } from "@/lib/validators";
import { UseFormReturn, useWatch } from "react-hook-form";
import { useToast } from "../shared/header/hooks/use-toast";
import { Card, CardContent } from "../ui/card";
import { FormControl, FormField, FormItem, FormLabel } from "../ui/form";
import { Checkbox } from "../ui/checkbox";
import Image from "next/image";
import { UploadButton } from "@/lib/uploadthing";

interface ProductFeaturedFieldProps {
  form: UseFormReturn<UpdateProductInput>;
}

const ProductFeaturedField = ({ form }: ProductFeaturedFieldProps) => {
  const { toast } = useToast();

  const isFeatured = useWatch({
    control: form.control,
    name: "isFeatured",
  });

  const banner = useWatch({
    control: form.control,
    name: "banner",
  });

  return (
    <div className="upload-field">
      Featured Product
      <Card>
        <CardContent className="space-y-2 mt-2">
          <FormField
            control={form.control}
            name="isFeatured"
            render={({ field }) => (
              <FormItem className="space-x-2 items-center flex flex-row">
                <FormControl>
                  <Checkbox
                    checked={Boolean(field.value)}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <FormLabel>Is Featured?</FormLabel>
              </FormItem>
            )}
          />
          {isFeatured && banner && (
            <Image
              src={banner}
              alt="banner image"
              className="w-full object-cover object-center rounded-sm"
              width={1920}
              height={680}
            />
          )}

          {isFeatured && !banner && (
            <UploadButton
              endpoint="imageUploader"
              onClientUploadComplete={(res: { url: string }[]) => {
                const uploadUrl = res?.[0]?.url;
                if (!uploadUrl) return;
                form.setValue("banner", uploadUrl, {
                  shouldValidate: true,
                });
              }}
              onUploadError={(error: Error) => {
                toast({
                  variant: "destructive",
                  description: `ERROR! ${error.message}`,
                });
              }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductFeaturedField;
