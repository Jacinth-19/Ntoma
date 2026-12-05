# Privacy notice — draft for review

Status: **draft**, not yet published. Reviewed against the Ghana Data Protection
Act, 2012 (Act 843). It has **not** been reviewed by a lawyer or a Data
Protection Officer, and no registration with the Data Protection Commission has
been evidenced. Do not present this as compliance until that review happens.

## What Ntoma collects

| Data | Why | Where it lives |
|---|---|---|
| Email address | Sign-in and account recovery | Supabase Auth |
| Designs you save: style, sleeve, neck, length, notes, measurements | So your saved looks and tailor sheet survive on another device | `ntoma_designs`, private storage |
| Fabric photos you choose to add | To show the cloth alongside your design and to compare with the catalogue | Private storage bucket |
| Optional personal photo, only with your explicit consent | To model a design on you rather than a fictional character | Private storage bucket |
| Your numerical fabric signature | So matching does not need to re-send your photo | `ntoma_designs.assets` |
| Daily usage counters | To keep the service free and prevent abuse | `ntoma_ai_usage`, `ntoma_ai_user_usage` |

Not collected: contacts, location, advertising identifiers, device fingerprint,
or any analytics that leave your browser.

## What happens to a fabric photo

1. It is resized **in your browser** before upload.
2. The uploaded copy sits in a private bucket, readable only by your account.
3. A numerical signature (colour and luminance values) is computed for matching.
   The signature cannot be turned back into a photo.
4. If you consent to AI fabric analysis, the image is sent to the Cloudflare
   Workers AI model named on screen. That provider processes it under its own
   terms. The response is text describing colour, pattern type and photo
   quality, with its uncertainty stated.

**Ntoma never sends your fabric photo to a search engine or to any third-party
image-search provider.** Catalogue matching runs on the signatures, in the app.

## What happens to a personal photo

Only if you tick the consent box. The consent text is versioned
(`ntoma-photo-consent-v1`) and stored with the record so it is clear what you
agreed to. You can withdraw by removing the photo; the record and its stored
object are deleted.

If you do not consent, the product uses a fictional illustrated character
instead. You are never asked for a photo to get a result.

## Generated images

Every generated image and every shared tailor sheet carries this notice:

> AI-generated fashion inspiration — not a guarantee of actual fit, tailoring
> accuracy, fabric behavior, or final garment appearance.

Generated previews are illustrative. They are not a tailor's measurement and
not a promise about how cloth will behave.

## Sharing

Nothing is shared by default. When you choose to share a tailor sheet, your
device's own share sheet handles it and you pick the recipient. Ntoma does not
publish your designs, does not create a public profile, and does not feed your
images into model training.

## Deletion

Deleting an account:

1. immediately fences the account: no new AI requests, no new uploads, no reads;
2. drains and deletes every stored object under your prefix;
3. deletes your design rows;
4. removes the auth record;
5. leaves a **one-way hash** of your email so the same address cannot be
   re-registered into a half-deleted account. The hash cannot be reversed to
   your address. It is cleared when deletion completes.

Deleting a single design deletes its stored images too.

## Retention

- Account data: until you delete it.
- Deletion tombstone hash: until the deletion completes, then cleared.
- Usage counters: numeric only, no images, retained for abuse prevention.
- Backups: retained per `docs/BACKUP.md`; a deleted account persists in older
  backups until those backups age out. This is stated here rather than hidden.

## Your rights under Act 843

Access, correction, deletion and objection. The in-app deletion path covers
deletion. For anything else, use the contact address published on the app's
support screen. A response target of 21 days is proposed, **not** yet tested
against real requests.

## Children

The product is not directed at children. No age assurance is implemented. This
is a known gap, listed rather than glossed over.

## Known gaps in this draft

- No DPO named.
- No Data Protection Commission registration evidence.
- No lawyer review.
- Retention periods above are proposals, not enforced by code.
- Sub-processors (Supabase, Cloudflare) are named in the deployment docs but the
  customer-facing notice still needs their final wording and locations.
