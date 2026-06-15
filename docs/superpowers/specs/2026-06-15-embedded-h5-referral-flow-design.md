# Embedded H5 Referral Flow Design

## Purpose

Update the OpenBeanBank demo so it presents a single, clear embedded H5 referral
journey from BeanBank to BeanExchange. The end user should experience this as
opening a BeanExchange-provided H5 service inside the BeanBank context, granting
permission to share BeanBank KYC details, completing BeanExchange onboarding
checks, and entering the BeanExchange trading home.

This demo focuses only on embedded H5. It must not present API referral or
omnibus concepts as part of the end-user journey.

## Model Boundaries

### Embedded H5

BeanBank sends the user into a BeanExchange H5 experience. BeanExchange owns the
end-user account, KYC confirmation, required trading checks, custody, and trading
experience. BeanBank may provide KYC details with the user's consent.

This is the only model represented in this demo.

### API Referral

API referral patterns may involve broker/link identifiers, sub-accounts, API
keys, trade permissions, delegated order placement, callback handling, and
server-to-server integration. These details are not part of the embedded H5
end-user demo.

### Omnibus

Omnibus patterns involve BeanBank facing BeanExchange through an institutional
account, with BeanBank retaining the end-user relationship, KYC, ledger, and
positions. This demo must not introduce omnibus account, omnibus ledger, or
institutional API concepts.

## User Flow

1. The user starts on the BeanBank home screen.
2. The user taps the BeanExchange entry banner.
3. BeanBank shows a consent sheet explaining that the user is entering a
   BeanExchange-provided service and asking permission to share KYC details.
4. The consent toggle must be enabled before the primary continue button becomes
   clickable.
5. After consent, the user enters the BeanExchange H5 welcome/opening screen.
6. BeanExchange shows its service introduction and virtual asset risk warning.
7. The user starts account opening.
8. BeanExchange shows a KYC confirmation screen using details provided by
   BeanBank.
9. The user confirms the imported KYC details.
10. The user completes BeanExchange-required checks, such as phone/email
    verification and virtual asset knowledge assessment.
11. The user reaches the BeanExchange trading home.
12. If the flow returns to BeanBank, BeanBank may show a simple service status
    such as "BeanExchange service opened" or "BeanExchange connected."

## Explicitly Excluded From The H5 Demo

- OAuth technical pages.
- Client ID display.
- Redirect URL display.
- Token display.
- API key creation.
- API key storage.
- Link ID display or binding.
- Copy that says BeanBank will place trades through an API key on behalf of the
  user.
- Any omnibus account, omnibus position, omnibus ledger, or institutional
  account flow.

## Screen Design

### BeanBank Home

The entry banner should frame the action as opening or entering BeanExchange
virtual asset trading service. The banner should not imply API linking or show
technical integration details.

### BeanBank Consent Sheet

The sheet should remain in BeanBank's visual language. It should explain that
BeanExchange provides the next service and that BeanBank requests the user's
permission to share KYC details with BeanExchange.

The existing consent rule remains required: before the consent toggle is green,
the "OK, Continue" action is greyed out and disabled.

### BeanExchange H5 Welcome

The welcome screen should present BeanExchange as the service provider. It may
include risk warnings and an account-opening call to action. It should not use
OAuth, API, token, API key, or Link ID language.

### BeanExchange KYC Confirmation

The KYC screen should show BeanBank-provided details as pre-filled information.
The user confirms the details before continuing. The screen should make clear
that the information was provided by BeanBank with user consent.

### BeanExchange Required Checks

The H5 flow may retain phone/email verification and virtual asset knowledge
assessment as BeanExchange-required checks before trading. These are product and
compliance steps visible to the end user.

### BeanExchange Trading Home

The trading home should represent the user's BeanExchange account. It can show
pending verification states until all required checks are complete.

### BeanBank Connected State

If the user returns to BeanBank after completing the flow, BeanBank may show a
plain service state such as "BeanExchange service opened." It must not show API
keys, Link IDs, tokens, or other technical integration artifacts.

## State And Data

The prototype can continue using local React state. The main state concepts are:

- Whether the BeanExchange H5 mini app is open.
- Whether the user consented to share BeanBank KYC details.
- Whether the BeanExchange account/service has been opened.
- Whether BeanExchange KYC confirmation is complete.
- Whether required checks are complete.

KYC data remains fictional demo data. No real PII is stored or processed.

## Error And Edge Cases

- If the user has not consented to share KYC details, the continue button stays
  disabled on the BeanBank consent sheet.
- If the user cancels, the mini app closes and the user returns to BeanBank.
- If the user resets the demo, consent, account opening, KYC, and verification
  states return to their initial values.

## Testing And Verification

Implementation should verify:

- The consent continue button is disabled until consent is granted.
- The H5 flow contains no user-visible API referral terms such as API Key,
  Client ID, Redirect URL, Token, or Link ID.
- The main happy path reaches the BeanExchange trading home after consent,
  account opening, KYC confirmation, and required checks.
- The project still builds successfully with `npm run build`.

## Implementation Scope

Keep implementation scoped to the existing OpenBeanBank H5 prototype. Prefer the
current single-file prototype style unless the implementation becomes difficult
to read. Do not introduce real network calls, OAuth libraries, API key mocks, or
backend simulation.
