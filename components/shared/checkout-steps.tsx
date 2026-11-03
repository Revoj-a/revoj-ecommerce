import React from "react";
import { cn } from "@/lib/utils";

const CheckoutSteps = ({ current = 0 }) => {
  return (
    <div className="flex flex-col md:flex-row justify-center items-center space-y-2 md:space-y-0 md:space-x-4 mb-10 w-full">
      {["User Login", "Shipping Address", "Payment Method", "Place Order"].map(
        (step, index) => (
          <React.Fragment key={step}>
            <div
              className={cn(
                "p-2 w-56 rounded-full text-center text-sm font-medium",
                index === current
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground",
              )}
            >
              {step}
            </div>
            {step !== "Place Order" && (
              <hr className="hidden md:block w-12 border-t border-gray-300 mx-2" />
            )}
          </React.Fragment>
        ),
      )}
    </div>
  );
};

export default CheckoutSteps;
