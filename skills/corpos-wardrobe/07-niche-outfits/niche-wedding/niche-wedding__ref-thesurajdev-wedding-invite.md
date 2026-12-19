/* SOURCE: genome-vault/niche-wedding/ref-thesurajdev-wedding-invite.md */
# 🪔 Wedding Invite — Interactive Hindi Wedding Invitation

A single-file, mobile-first, animated digital wedding invitation in Hindi (Devanagari), with a temple-door entrance, an envelope that opens into a full-screen invitation card, a multi-event schedule carousel, venue map and background music.

No build step. No framework. One `index.html` plus your media files.

**Live demo:** https://thesurajdev.github.io/wedding-invite/

## 📁 Project structure

```
wedding-invite/
├── index.html          # The entire site: HTML, CSS, JS and config
├── image1.jpg          # Intro / couple photo
├── og-image.jpg        # Link-preview image (1200×630)
├── desktop_arti.webm   # Hero video for desktop
├── mobile_arti.webm    # Hero video for mobile
├── ganesh_mantra.mp3   # Music for the hero screen
├── wedding_song.mp3    # Music for the rest of the page
├── README.md
└── LICENSE
```

File names are examples. You can use any names as long as `index.html` points to them.

---

## 🚀 Quick start

1. **Fork or clone** this repo.
   ```bash
   git clone https://github.com/thesurajdev/wedding-invite.git
   cd wedding-invite
   ```
2. **Edit the config** in `index.html` (see below). Everything editable is in one JSON block.
3. **Replace the media files** with your own.
4. **Preview locally**: just open `index.html`, or run a tiny server:
   ```bash
   python3 -m http.server 8000
   # then visit http://localhost:8000
   ```
5. **Deploy** (see [Deployment](#-deployment)).

---

## ⚙️ Customising

All content lives in one place, the `<script id="wedding-config" type="application/json">` block near the top of `<body>`. You don't need to touch the HTML or JavaScript to change text, dates, venue or media.

```json
{
  "couple": {
    "brideName": "पलक",
    "groomName": "सूरज",
    "coupleShort": "Palak weds Suraj"
  },
  "hosts": {
    "blessingsLine": "माता-पिता एवं समस्त परिवारजनों के आशीर्वाद से",
    "invitationNote": "सादर आमंत्रित"
  },
  "event": {
    "titleHindi": "शुभ विवाह",
    "dateDisplay": "21 November 2026, Saturday",
    "cityLine": "नई दिल्ली"
  },
  "venue": {
    "name": "Venue name",
    "city": "Full address",
    "mapQuery": "",
    "mapLink": "https://maps.app.goo.gl/xxxx",
    "parkingNote": "Valet parking available at venue"
  },
  "schedule": {
    "events": [
      {
        "title": "हल्दी समारोह",
        "titleEnglish": "HALDI CEREMONY",
        "dateDisplay": "20 नवंबर 2026, शुक्रवार",
        "dateISO": "2026-11-20T11:00:00+05:30",
        "timeDisplay": "प्रातः 11:00 बजे",
        "venueLine": "Residence, Vikaspuri"
      }
    ]
  },
  "media": {
    "introImage": "image1.jpg",
    "heroVideoDesktop": "desktop_arti.webm",
    "heroVideoMobile": "mobile_arti.webm",
    "bgMusicPrimary": "ganesh_mantra.mp3",
    "bgMusicSecondary": "wedding_song.mp3"
  },
  "footer": {
    "line": "आपका शुभ आगमन ही हमारे लिए सबसे बड़ा आशीर्वाद होगा"
  }
}
```

### Config reference

| Key | What it controls |
|---|---|
| `couple.brideName` / `groomName` | Names on the envelope card, letter and intro screen. The first letter of `brideName` appears on the wax seal. |
| `couple.coupleShort` | Short English line in the footer and link preview. |
| `hosts.blessingsLine` | Line above the invitation text on the intro screen. |
| `hosts.invitationNote` | Closing line on the intro screen. |
| `event.titleHindi` | Main title ("शुभ विवाह") used on the preloader, card and intro. |
| `event.dateDisplay` / `cityLine` | Shown on the letter and intro screen. |
| `venue.name` / `city` | Venue text under the map. |
| `venue.mapQuery` | Optional search text fo