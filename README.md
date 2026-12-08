# PhotoFinder AI

A lightweight, Chrome-friendly public image-search starter.

## Run

Enable GitHub Pages for this repository (Settings → Pages → Deploy from a branch → `main` → `/ (root)`), then open the Pages URL in Chrome.

## Current features
- Local image selection and preview; this page does not upload the selected image.
- Optional browser-native face-region detection where the browser supports the experimental `FaceDetector` API. This is detection only, not identity recognition.
- Links to Google Lens, TinEye, Yandex Images and Bing Visual Search for user-initiated reverse-image searches.

## Important limits
- Search links open the providers; the user must submit the image there. This starter does not automatically search or aggregate social platforms.
- It cannot identify a person, locate private accounts, access private posts, bypass login/privacy controls, or guarantee whether an image has ever appeared online.
- Automated public-web image matching would require a supported provider API, backend, credentials, consent and privacy disclosures.

## Privacy
The selected image is held locally in the browser for preview and is not sent to this website's server by the page code.
