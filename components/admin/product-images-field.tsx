"use client";

import { UpdateProductInput } from "@/lib/validators";
import { UseFormReturn, useWatch } from "react-hook-form";
import { useToast } from "../shared/header/hooks/use-toast";
import { FormControl, FormField, FormItem, FormLabel } from "../ui/form";
import { Card, CardContent } from "../ui/card";
import Image from "next/image";
import { UploadButton } from "@/lib/uploadthing";

interface ProductImagesFieldProps {
  form: UseFormReturn<UpdateProductInput>;
}

const ProductImagesField = ({ form }: ProductImagesFieldProps) => {
  const { toast } = useToast();
  const images =
    useWatch({
      control: form.control,
      name: "images",
    }) ?? [];

  return (
    <FormField
      control={form.control}
      name="images"
      render={() => (
        <FormItem className="w-full">
          <FormLabel>Images</FormLabel>
          <Card>
            <CardContent className="space-y-2 mt-2 min-h-48">
              <div className="flex flex-wrap items-center gap-2">
                {images.map((image: string) => (
                  <Image
                    key={image}
                    src={image}
                    alt="product image"
                    className="w-20 h-20 object-cover object-center rounded-sm"
                    width={100}
                    height={100}
                  />
                ))}
                <FormControl>
                  <UploadButton
                    endpoint="imageUploader"
                    onClientUploadComplete={(res: { url: string }[]) => {
                      const uploadedUrl = res?.[0]?.url;
                      if (!uploadedUrl) return;
                      form.setValue("images", [...images, uploadedUrl], {
                        shouldValidate: true,
                      });
                    }}
                    onUploadError={(error: Error) => {
                      toast({
                        variant: "destructive",
                        description: `ERROR ${error.message}`,
                      });
                    }}
                  />
                </FormControl>
              </div>
            </CardContent>
          </Card>
        </FormItem>
      )}
    ></FormField>
  );
};

export default ProductImagesField;
