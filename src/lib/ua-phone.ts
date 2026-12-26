export const UA_COUNTRY_CODE = "+380";
export const UA_SUBSCRIBER_DIGITS = 9;

/** `050…`, `380…` and `+380…` all come down to the 9 digits after +380. */
export const extractSubscriberDigits = (value: string): string =>
  value.replace(/\D/g, "").replace(/^380/, "").replace(/^0/, "").slice(0, UA_SUBSCRIBER_DIGITS);

export const formatPhoneInput = (value: string): string => {
  const digits = extractSubscriberDigits(value);
  return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)]
    .filter(Boolean)
    .join(" ");
};

export const normalizeUaPhone = (value: string): string =>
  `${UA_COUNTRY_CODE}${extractSubscriberDigits(value)}`;

export const isValidUaPhone = (value: string): boolean =>
  extractSubscriberDigits(value).length === UA_SUBSCRIBER_DIGITS;
