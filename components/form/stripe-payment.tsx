"use client";

import { useMemo, useState } from "react";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { Button } from "@gorth-com/primitive/custom/button";
import { useForm } from "@gorth-com/primitive/cores/tanstack/form";
import {
  Field,
  FieldError,
  FieldGroup,
} from "@gorth-com/primitive/default/field";
import { stripePaymentFormSchema } from "@/schemas/stripe-payment-form";

interface StripePaymentProps {
  clientSecret: string;
  publishableKey: string;
  returnUrl: string;
  onCancel?: () => void;
}

function StripePaymentForm({
  returnUrl,
  onCancel,
}: Pick<StripePaymentProps, "returnUrl" | "onCancel">) {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState<string | null>(null);

  const form = useForm({
    defaultValues: { paymentComplete: false },
    validators: { onSubmit: stripePaymentFormSchema },
    onSubmit: async () => {
      if (!stripe || !elements) return;
      setMessage(null);
      try {
        const { error } = await stripe.confirmPayment({
          elements,
          confirmParams: { return_url: returnUrl },
        });
        if (error) setMessage(error.message ?? "Payment confirmation failed");
      } catch (error) {
        setMessage(
          error instanceof Error
            ? error.message
            : "Payment confirmation failed",
        );
      }
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <FieldGroup>
        <form.Field name="paymentComplete">
          {(field) => {
            const invalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={invalid} aria-label="Payment details">
                <PaymentElement
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.complete)}
                />
                {invalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>
        {message && <FieldError>{message}</FieldError>}
        <form.Subscribe
          selector={(state) =>
            [state.isSubmitting, state.values.paymentComplete] as const
          }
        >
          {([submitting, paymentComplete]) => (
            <div className="flex justify-end gap-2">
              {onCancel && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  disabled={submitting}
                >
                  Cancel
                </Button>
              )}
              <Button
                type="submit"
                disabled={
                  !stripe || !elements || !paymentComplete || submitting
                }
              >
                {submitting ? "Confirming…" : "Confirm payment"}
              </Button>
            </div>
          )}
        </form.Subscribe>
      </FieldGroup>
    </form>
  );
}

export function StripePayment({
  clientSecret,
  publishableKey,
  returnUrl,
  onCancel,
}: StripePaymentProps) {
  const stripe = useMemo(() => loadStripe(publishableKey), [publishableKey]);

  return (
    <Elements stripe={stripe} options={{ clientSecret }}>
      <StripePaymentForm returnUrl={returnUrl} onCancel={onCancel} />
    </Elements>
  );
}
