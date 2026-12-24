# Listing drafts for MI-RA:Datasets

Drafts only. Nothing here has been submitted. Lines marked **[you fill]** need facts only MI-RA Lab has.

## 1. Robotics Center data marketplace

Form: https://www.roboticscenter.ai/marketplace/sell#apply

| Field | Draft answer |
| --- | --- |
| Your name | Siddharth Kanungo |
| Work email | **[you fill]** the address that should get replies |
| Company, lab or team | MI-RA:Datasets, IIT Mandi iHub & HCi Foundation |
| Website | **[you fill]** the live Vercel address once the site is deployed |
| How do you want to work with us? | Collect data to order (choose Both once a MI-RA:Datasets dataset is ready to list) |
| Where you collect (country) | India |
| Data types | Motion capture; Egocentric (first-person) video. Tick Tactile / force and Robot teleoperation only if MI-RA Lab can deliver them today |
| Hours recorded so far | **[you fill]** |
| Hours you can collect per month | **[you fill]** |
| Capture setup | MI-RA Lab, IIT Mandi iHub & HCi Foundation: 16 motion capture cameras; 16 cinema-grade 6K cameras plus LiDAR in a 15 ft spheroid volumetric rig; a microphone array for spatial audio; an anechoic chamber (NC-16 with HVAC, 0.09 to 0.17 s decay); a multi-sensor room with EEG, EMG, EDA and ECG; a dark room with a camera calibration station; and UX test and observation labs with a one-way mirror. |
| Formats you deliver | **[you fill]** for example BVH, FBX, C3D or MP4, only those you can export today |
| Sample link | **[you fill]** a link to a sample take, such as the reel on the live site |
| Anything else | We record made-to-order human motion for AI video generation, animation and Physical AI: single and multi-performer takes (yoga, sport, fighting, dance), retargeted to 3D characters, and multimodal episodes across eight data streams (manipulation, teleoperation, force and tactile, locomotion, navigation, egocentric activity, vision-language-action, and failure and recovery). Every capture is planned with the buyer, recorded in our rooms and delivered in the buyer's format. **[you fill]** annotations and any existing licences |
| Rights and consent box | **Yours to tick**, only if every recorded person agreed in writing to the recording and its use for training AI models |

Their rules to check before you send: written consent from everyone recorded, faces and personal documents kept out of frame or blurred, and no personal data in files or metadata.

## 2. Official MCP registry

`server.json` in this repo is ready. Before publishing:

1. Deploy the site on Vercel and check that `https://YOUR-DOMAIN/mcp` answers (see the curl test in the README).
2. In `server.json`, replace `REPLACE-WITH-YOUR-DOMAIN` with the live domain.
3. Install the publisher and sign in as a member of the WayFable GitHub organisation:

```bash
brew install mcp-publisher
mcp-publisher login github
mcp-publisher publish
```

The name `io.github.wayfable/databox` is tied to the WayFable organisation. To list it under your own domain instead, change the name to the reverse form of the domain (for example `in.co.mi-ra/databox`) and sign in with `mcp-publisher login dns` or `login http`.
