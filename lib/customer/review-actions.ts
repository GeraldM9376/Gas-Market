"use server";

import { createClient } from "@/lib/supabase/server";

export type ReviewResult = {
  success: boolean;
  message: string;
};

export async function submitGuestReview(
  trackingToken: string,
  rating: number,
  comment: string
): Promise<ReviewResult> {
  const token = String(trackingToken ?? "").trim();
  const reviewRating = Number(rating);
  const reviewComment = String(comment ?? "").trim();

  if (!/^[0-9a-f]{64}$/i.test(token)) {
    return { success: false, message: "This tracking link is invalid." };
  }

  if (!Number.isInteger(reviewRating) || reviewRating < 1 || reviewRating > 5) {
    return { success: false, message: "Choose a rating from 1 to 5." };
  }

  if (reviewComment.length > 2000) {
    return { success: false, message: "Your review must be 2,000 characters or fewer." };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("submit_guest_order_review", {
    p_tracking_token: token,
    p_rating: reviewRating,
    p_comment: reviewComment || null,
  });

  if (error) {
    return {
      success: false,
      message: error.message || "Your review could not be submitted.",
    };
  }

  if (!data?.success) {
    return {
      success: false,
      message: data?.message || "Your review could not be submitted.",
    };
  }

  return {
    success: true,
    message: data.message || "Thank you. Your review has been submitted.",
  };
}