"use server";

import { submitEnquiryForm, type EnquiryState } from "@/lib/enquiries";

export async function submitEnquiryAction(
  _prev: EnquiryState,
  fd: FormData,
): Promise<EnquiryState> {
  return submitEnquiryForm(fd);
}
