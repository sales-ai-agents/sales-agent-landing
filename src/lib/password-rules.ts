export const PASSWORD_MIN_LENGTH = 8;

const SPECIAL_OR_DIGIT = /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/;
const UPPERCASE = /[A-ZА-ЯІЇЄҐ]/;

export type PasswordRuleKey = "minLength" | "uppercase" | "digitOrSpecial";

export interface PasswordRule {
  key: PasswordRuleKey;
  test: (value: string) => boolean;
}

export const REQUIRED_PASSWORD_RULE: PasswordRule = {
  key: "minLength",
  test: (value) => value.length >= PASSWORD_MIN_LENGTH,
};

export const RECOMMENDED_PASSWORD_RULES: readonly PasswordRule[] = [
  { key: "uppercase", test: (value) => UPPERCASE.test(value) },
  { key: "digitOrSpecial", test: (value) => SPECIAL_OR_DIGIT.test(value) },
];
